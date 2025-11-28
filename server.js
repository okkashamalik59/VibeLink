const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const { initDatabase, dbHelper, saveDatabase } = require('./database');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const JWT_SECRET = process.env.JWT_SECRET || 'whatsapp_clone_secret_key_2024';
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0'; // Listen on all network interfaces
const EDIT_WINDOW_MS = 60 * 60 * 1000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Store active socket connections
const activeUsers = new Map();
const pendingCalls = new Map(); // key: targetId, value: { payload, callerId, timeoutId }

// Short alias for database helper
let db;

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, phone, password } = req.body;

        if (!name || !phone || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Validate phone number format
        const phoneRegex = /^\+?[1-9]\d{9,14}$/;
        if (!phoneRegex.test(phone.replace(/[\s-]/g, ''))) {
            return res.status(400).json({ error: 'Invalid phone number format' });
        }

        // Check if user exists
        const existingUser = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
        if (existingUser) {
            return res.status(400).json({ error: 'Phone number already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const userId = uuidv4();
        const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
        
        db.prepare(`
            INSERT INTO users (id, name, phone, password, avatar, status, last_seen)
            VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
        `).run(userId, name, phone, hashedPassword, avatar, 'Vibing on VibeLink');

        // Generate token
        const token = jwt.sign({ userId, phone }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            token,
            user: { id: userId, name, phone, avatar, status: 'Vibing on VibeLink' }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({ error: 'Phone and password are required' });
        }

        const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Update last seen
        db.prepare('UPDATE users SET last_seen = datetime("now"), is_online = 1 WHERE id = ?').run(user.id);

        const token = jwt.sign({ userId: user.id, phone: user.phone }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                phone: user.phone,
                avatar: user.avatar,
                status: user.status
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Auth middleware
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
};

// ==================== USER ROUTES ====================

// Get current user
app.get('/api/user/me', authMiddleware, (req, res) => {
    const user = db.prepare('SELECT id, name, phone, avatar, status, is_online, last_seen FROM users WHERE id = ?').get(req.userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
});

// Update user profile
app.put('/api/user/profile', authMiddleware, (req, res) => {
    const { name, status, avatar } = req.body;
    
    if (name) {
        db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, req.userId);
    }
    if (status) {
        db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, req.userId);
    }
    if (avatar) {
        db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatar, req.userId);
    }
    
    const user = db.prepare('SELECT id, name, phone, avatar, status FROM users WHERE id = ?').get(req.userId);
    res.json(user);
});

// ==================== CONTACT ROUTES ====================

// Extract digits only from phone number
function getDigitsOnly(phone) {
    return phone.replace(/[^\d]/g, '');
}

// Search user by phone
app.get('/api/contacts/search', authMiddleware, (req, res) => {
    const { phone } = req.query;
    
    if (!phone) {
        return res.status(400).json({ error: 'Phone number required' });
    }

    // Get all users except current user
    const allUsers = db.prepare(`
        SELECT id, name, phone, avatar, status, is_online, last_seen 
        FROM users 
        WHERE id != ?
    `).all(req.userId);

    // Get search digits (remove all non-numeric)
    const searchDigits = getDigitsOnly(phone);
    
    // Find user with matching phone number
    const user = allUsers.find(u => {
        const userDigits = getDigitsOnly(u.phone);
        
        // Exact match
        if (u.phone === phone || userDigits === searchDigits) {
            return true;
        }
        
        // Check if one ends with the other (for different country code formats)
        // This handles cases like searching "3193092626" matching "+923193092626"
        if (searchDigits.length >= 9) {
            // Check if user's number ends with search digits
            if (userDigits.endsWith(searchDigits)) {
                return true;
            }
            // Check if search ends with user's last 9+ digits
            const userLast = userDigits.slice(-10);
            const searchLast = searchDigits.slice(-10);
            if (userLast === searchLast) {
                return true;
            }
            // Check if the last 9 digits match
            if (userDigits.slice(-9) === searchDigits.slice(-9)) {
                return true;
            }
        }
        
        return false;
    });

    if (!user) {
        return res.json({ found: false, message: 'User not found on VibeLink' });
    }

    // Check if already a contact
    const existingContact = db.prepare(`
        SELECT id FROM contacts WHERE user_id = ? AND contact_id = ?
    `).get(req.userId, user.id);

    res.json({
        found: true,
        user,
        isContact: !!existingContact
    });
});

// Add contact
app.post('/api/contacts/add', authMiddleware, (req, res) => {
    const { contactId, nickname } = req.body;

    if (!contactId) {
        return res.status(400).json({ error: 'Contact ID required' });
    }

    // Check if contact exists
    const contactUser = db.prepare('SELECT id, name FROM users WHERE id = ?').get(contactId);
    if (!contactUser) {
        return res.status(404).json({ error: 'User not found' });
    }

    // Check if already a contact
    const existing = db.prepare('SELECT id FROM contacts WHERE user_id = ? AND contact_id = ?').get(req.userId, contactId);
    if (existing) {
        return res.status(400).json({ error: 'Already in contacts' });
    }

    // Add contact
    const id = uuidv4();
    db.prepare(`
        INSERT INTO contacts (id, user_id, contact_id, nickname)
        VALUES (?, ?, ?, ?)
    `).run(id, req.userId, contactId, nickname || contactUser.name);

    res.json({ success: true, message: 'Contact added successfully' });
});

// Get all contacts
app.get('/api/contacts', authMiddleware, (req, res) => {
    const contacts = db.prepare(`
        SELECT u.id, u.name, u.phone, u.avatar, u.status, u.is_online, u.last_seen, c.nickname
        FROM contacts c
        JOIN users u ON c.contact_id = u.id
        WHERE c.user_id = ?
        ORDER BY u.name
    `).all(req.userId);

    res.json(contacts);
});

// Delete contact
app.delete('/api/contacts/:contactId', authMiddleware, (req, res) => {
    const { contactId } = req.params;
    
    db.prepare('DELETE FROM contacts WHERE user_id = ? AND contact_id = ?').run(req.userId, contactId);
    
    res.json({ success: true });
});

// ==================== CHAT ROUTES ====================

// Get or create chat
app.post('/api/chats', authMiddleware, (req, res) => {
    const { participantId } = req.body;

    if (!participantId) {
        return res.status(400).json({ error: 'Participant ID required' });
    }

    // Check for existing chat
    let chat = db.prepare(`
        SELECT c.* FROM chats c
        JOIN chat_participants cp1 ON c.id = cp1.chat_id AND cp1.user_id = ?
        JOIN chat_participants cp2 ON c.id = cp2.chat_id AND cp2.user_id = ?
        WHERE c.is_group = 0
    `).get(req.userId, participantId);

    if (!chat) {
        // Create new chat
        const chatId = uuidv4();
        db.prepare(`INSERT INTO chats (id, is_group) VALUES (?, 0)`).run(chatId);
        
        // Add participants
        db.prepare(`INSERT INTO chat_participants (id, chat_id, user_id) VALUES (?, ?, ?)`).run(uuidv4(), chatId, req.userId);
        db.prepare(`INSERT INTO chat_participants (id, chat_id, user_id) VALUES (?, ?, ?)`).run(uuidv4(), chatId, participantId);
        
        chat = db.prepare('SELECT * FROM chats WHERE id = ?').get(chatId);
    }

    // Get participant info
    const participant = db.prepare(`
        SELECT id, name, phone, avatar, status, is_online, last_seen FROM users WHERE id = ?
    `).get(participantId);

    res.json({ ...chat, participant });
});

// Get all chats for user
app.get('/api/chats', authMiddleware, (req, res) => {
    const chats = db.prepare(`
        SELECT DISTINCT c.id, c.is_group, c.group_name, c.group_avatar, c.created_at,
               u.id as participant_id, u.name as participant_name, u.phone as participant_phone,
               u.avatar as participant_avatar, u.is_online, u.last_seen
        FROM chats c
        JOIN chat_participants cp1 ON c.id = cp1.chat_id AND cp1.user_id = ?
        JOIN chat_participants cp2 ON c.id = cp2.chat_id AND cp2.user_id != ?
        JOIN users u ON cp2.user_id = u.id
        WHERE c.is_group = 0
    `).all(req.userId, req.userId);

    // Get last message and unread count for each chat
    const enrichedChats = chats.map(chat => {
        const lastMessage = db.prepare(`
            SELECT content, created_at FROM messages 
            WHERE chat_id = ? 
            ORDER BY created_at DESC LIMIT 1
        `).get(chat.id);
        
        const unreadCount = db.prepare(`
            SELECT COUNT(*) as count FROM messages 
            WHERE chat_id = ? AND sender_id != ? AND status != 'read'
        `).get(chat.id, req.userId);

        return {
            ...chat,
            last_message: lastMessage?.content || null,
            last_message_time: lastMessage?.created_at || null,
            unread_count: unreadCount?.count || 0
        };
    });

    // Sort by last message time
    enrichedChats.sort((a, b) => {
        if (!a.last_message_time) return 1;
        if (!b.last_message_time) return -1;
        return new Date(b.last_message_time) - new Date(a.last_message_time);
    });

    res.json(enrichedChats);
});

// ==================== MESSAGE ROUTES ====================

// Get messages for a chat
app.get('/api/messages/:chatId', authMiddleware, (req, res) => {
    const { chatId } = req.params;
    const { limit = 50, before } = req.query;

    // Verify user is participant
    const participant = db.prepare(`
        SELECT id FROM chat_participants WHERE chat_id = ? AND user_id = ?
    `).get(chatId, req.userId);

    if (!participant) {
        return res.status(403).json({ error: 'Not a participant of this chat' });
    }

    const clearState = db.prepare('SELECT cleared_at FROM chat_clears WHERE user_id = ? AND chat_id = ?')
        .get(req.userId, chatId);
    const clearedAt = clearState?.cleared_at;

    const baseQuery = `
        SELECT m.*, 
               u.name as sender_name, 
               u.avatar as sender_avatar,
               CASE WHEN sm.id IS NULL THEN 0 ELSE 1 END as is_starred
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        LEFT JOIN deleted_messages dm ON dm.message_id = m.id AND dm.user_id = ?
        LEFT JOIN starred_messages sm ON sm.message_id = m.id AND sm.user_id = ?
        WHERE m.chat_id = ?
        ${clearedAt ? 'AND m.created_at > ?' : ''}
        ${before ? 'AND m.created_at < ?' : ''}
        AND dm.id IS NULL
        ORDER BY m.created_at DESC LIMIT ?
    `;

    const params = [req.userId, req.userId, chatId];
    if (clearedAt) params.push(clearedAt);
    if (before) params.push(before);
    params.push(parseInt(limit));

    const messages = db.prepare(baseQuery).all(...params);

    const messageIds = messages.map(m => m.id);
    if (messageIds.length) {
        const placeholders = messageIds.map(() => '?').join(',');
        const reactionRows = db.prepare(`
            SELECT message_id, emoji, user_id 
            FROM message_reactions 
            WHERE message_id IN (${placeholders})
        `).all(...messageIds);
        const reactionMap = {};
        reactionRows.forEach(row => {
            if (!reactionMap[row.message_id]) {
                reactionMap[row.message_id] = {};
            }
            if (!reactionMap[row.message_id][row.emoji]) {
                reactionMap[row.message_id][row.emoji] = [];
            }
            reactionMap[row.message_id][row.emoji].push(row.user_id);
        });
        messages.forEach(msg => {
            const reactions = reactionMap[msg.id];
            if (reactions) {
                msg.reactions = Object.entries(reactions).map(([emoji, users]) => ({
                    emoji,
                    count: users.length,
                    users
                }));
            } else {
                msg.reactions = [];
            }
        });
    } else {
        messages.forEach(msg => {
            msg.reactions = [];
        });
    }

    // Mark messages as read
    db.prepare(`
        UPDATE messages SET status = 'read' 
        WHERE chat_id = ? AND sender_id != ? AND status != 'read'
    `).run(chatId, req.userId);

    res.json(messages.reverse());
});

const isBlocked = (userId, targetId) => {
    return db.prepare('SELECT id FROM blocked_users WHERE user_id = ? AND blocked_id = ?').get(userId, targetId);
};

// Send message (HTTP fallback)
app.post('/api/messages', authMiddleware, (req, res) => {
    const { chatId, content, type = 'text' } = req.body;

    if (!chatId || !content) {
        return res.status(400).json({ error: 'Chat ID and content required' });
    }

    // Verify user is participant
    const participant = db.prepare(`
        SELECT id FROM chat_participants WHERE chat_id = ? AND user_id = ?
    `).get(chatId, req.userId);

    if (!participant) {
        return res.status(403).json({ error: 'Not a participant of this chat' });
    }

    const otherParticipant = db.prepare(`
        SELECT user_id FROM chat_participants WHERE chat_id = ? AND user_id != ?
    `).get(chatId, req.userId);

    if (otherParticipant) {
        if (isBlocked(req.userId, otherParticipant.user_id) || isBlocked(otherParticipant.user_id, req.userId)) {
            return res.status(403).json({ error: 'Messaging unavailable' });
        }
    }

    const messageId = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
        INSERT INTO messages (id, chat_id, sender_id, content, type, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'sent', ?)
    `).run(messageId, chatId, req.userId, content, type, now);

    const message = db.prepare(`
        SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        WHERE m.id = ?
    `).get(messageId);
    message.is_starred = 0;
    message.reactions = [];
    message.is_edited = message.is_edited || 0;

    // Emit to socket
    io.to(chatId).emit('new_message', message);

    res.json({ ...message });
});

// Edit message (one-time within 1 hour)
app.put('/api/messages/:messageId', authMiddleware, (req, res) => {
    const { messageId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
        return res.status(400).json({ error: 'Content required' });
    }

    const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(messageId);
    if (!message) {
        return res.status(404).json({ error: 'Message not found' });
    }
    if (message.sender_id !== req.userId) {
        return res.status(403).json({ error: 'Only the sender can edit this message' });
    }
    if (message.type !== 'text') {
        return res.status(400).json({ error: 'Only text messages can be edited' });
    }
    const createdAt = new Date(message.created_at);
    if (Date.now() - createdAt.getTime() > EDIT_WINDOW_MS) {
        return res.status(400).json({ error: 'Edit window expired' });
    }
    if ((message.edit_count || 0) >= 1) {
        return res.status(400).json({ error: 'Message already edited' });
    }

    const now = new Date().toISOString();
    db.prepare(`
        UPDATE messages 
        SET content = ?, is_edited = 1, edited_at = ?, edit_count = COALESCE(edit_count, 0) + 1
        WHERE id = ?
    `).run(content, now, messageId);

    const updated = db.prepare(`
        SELECT m.*, u.name as sender_name, u.avatar as sender_avatar,
               CASE WHEN sm.id IS NULL THEN 0 ELSE 1 END as is_starred
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        LEFT JOIN starred_messages sm ON sm.message_id = m.id AND sm.user_id = ?
        WHERE m.id = ?
    `).get(req.userId, messageId);

    io.to(message.chat_id).emit('message_edited', {
        id: messageId,
        chat_id: message.chat_id,
        content,
        edited_at: now,
        sender_id: message.sender_id
    });

    res.json(updated);
});

// Star / unstar message
app.post('/api/messages/:messageId/star', authMiddleware, (req, res) => {
    const { messageId } = req.params;
    const { star } = req.body;

    const message = db.prepare('SELECT chat_id FROM messages WHERE id = ?').get(messageId);
    if (!message) {
        return res.status(404).json({ error: 'Message not found' });
    }

    const participant = db.prepare(`
        SELECT id FROM chat_participants WHERE chat_id = ? AND user_id = ?
    `).get(message.chat_id, req.userId);

    if (!participant) {
        return res.status(403).json({ error: 'Not a participant' });
    }

    if (star) {
        const existing = db.prepare('SELECT id FROM starred_messages WHERE user_id = ? AND message_id = ?')
            .get(req.userId, messageId);
        if (!existing) {
            db.prepare('INSERT INTO starred_messages (id, user_id, message_id) VALUES (?, ?, ?)')
                .run(uuidv4(), req.userId, messageId);
        }
    } else {
        db.prepare('DELETE FROM starred_messages WHERE user_id = ? AND message_id = ?')
            .run(req.userId, messageId);
    }

    res.json({ success: true, starred: !!star });
});

// Delete selected messages for current user
app.post('/api/messages/delete', authMiddleware, (req, res) => {
    const { messageIds = [] } = req.body;
    if (!Array.isArray(messageIds) || messageIds.length === 0) {
        return res.status(400).json({ error: 'No messages specified' });
    }

    messageIds.forEach((messageId) => {
        const message = db.prepare('SELECT chat_id FROM messages WHERE id = ?').get(messageId);
        if (!message) return;

        const participant = db.prepare(`
            SELECT id FROM chat_participants WHERE chat_id = ? AND user_id = ?
        `).get(message.chat_id, req.userId);

        if (!participant) return;

        const existing = db.prepare('SELECT id FROM deleted_messages WHERE user_id = ? AND message_id = ?')
            .get(req.userId, messageId);
        if (!existing) {
            db.prepare('INSERT INTO deleted_messages (id, user_id, message_id) VALUES (?, ?, ?)')
                .run(uuidv4(), req.userId, messageId);
        }
    });

    res.json({ success: true });
});

const getReactionSummary = (messageId) => {
    const rows = db.prepare('SELECT emoji, user_id FROM message_reactions WHERE message_id = ?').all(messageId);
    const map = {};
    rows.forEach(row => {
        if (!map[row.emoji]) {
            map[row.emoji] = [];
        }
        map[row.emoji].push(row.user_id);
    });
    return Object.entries(map).map(([emoji, users]) => ({
        emoji,
        count: users.length,
        users
    }));
};

// React to message
app.post('/api/messages/:messageId/react', authMiddleware, (req, res) => {
    const { messageId } = req.params;
    const { emoji } = req.body;

    const message = db.prepare('SELECT chat_id FROM messages WHERE id = ?').get(messageId);
    if (!message) {
        return res.status(404).json({ error: 'Message not found' });
    }

    const participant = db.prepare(`
        SELECT id FROM chat_participants WHERE chat_id = ? AND user_id = ?
    `).get(message.chat_id, req.userId);

    if (!participant) {
        return res.status(403).json({ error: 'Not a participant of this chat' });
    }

    const existing = db.prepare('SELECT id, emoji FROM message_reactions WHERE message_id = ? AND user_id = ?')
        .get(messageId, req.userId);

    if (!emoji) {
        if (existing) {
            db.prepare('DELETE FROM message_reactions WHERE id = ?').run(existing.id);
        }
    } else if (existing && existing.emoji === emoji) {
        db.prepare('DELETE FROM message_reactions WHERE id = ?').run(existing.id);
    } else if (existing) {
        db.prepare('UPDATE message_reactions SET emoji = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(emoji, existing.id);
    } else {
        db.prepare('INSERT INTO message_reactions (id, message_id, user_id, emoji) VALUES (?, ?, ?, ?)')
            .run(uuidv4(), messageId, req.userId, emoji);
    }

    const summary = getReactionSummary(messageId);
    io.to(message.chat_id).emit('message_reacted', { messageId, reactions: summary });
    res.json({ messageId, reactions: summary });
});

// Clear chat history (per user)
app.delete('/api/chats/:chatId/messages', authMiddleware, (req, res) => {
    const { chatId } = req.params;

    const participant = db.prepare(`
        SELECT id FROM chat_participants WHERE chat_id = ? AND user_id = ?
    `).get(chatId, req.userId);

    if (!participant) {
        return res.status(403).json({ error: 'Not a participant of this chat' });
    }

    const existing = db.prepare('SELECT id FROM chat_clears WHERE user_id = ? AND chat_id = ?').get(req.userId, chatId);
    const now = new Date().toISOString();
    if (existing) {
        db.prepare('UPDATE chat_clears SET cleared_at = ? WHERE id = ?').run(now, existing.id);
    } else {
        db.prepare('INSERT INTO chat_clears (id, user_id, chat_id, cleared_at) VALUES (?, ?, ?, ?)')
            .run(uuidv4(), req.userId, chatId, now);
    }

    res.json({ success: true });
});

// Block / unblock user
app.post('/api/contacts/block', authMiddleware, (req, res) => {
    const { targetId, block } = req.body;
    if (!targetId) {
        return res.status(400).json({ error: 'Target ID required' });
    }

    if (block) {
        const existing = db.prepare('SELECT id FROM blocked_users WHERE user_id = ? AND blocked_id = ?').get(req.userId, targetId);
        if (!existing) {
            db.prepare('INSERT INTO blocked_users (id, user_id, blocked_id) VALUES (?, ?, ?)')
                .run(uuidv4(), req.userId, targetId);
        }
        return res.json({ success: true, blocked: true });
    } else {
        db.prepare('DELETE FROM blocked_users WHERE user_id = ? AND blocked_id = ?').run(req.userId, targetId);
        return res.json({ success: true, blocked: false });
    }
});

app.get('/api/contacts/block-status/:targetId', authMiddleware, (req, res) => {
    const { targetId } = req.params;
    if (!targetId) {
        return res.status(400).json({ error: 'Target ID required' });
    }
    const blocked = !!db.prepare('SELECT id FROM blocked_users WHERE user_id = ? AND blocked_id = ?').get(req.userId, targetId);
    res.json({ blocked });
});

app.get('/api/contacts/blocked', authMiddleware, (req, res) => {
    const blocked = db.prepare(`
        SELECT bu.blocked_id as id, u.name, u.phone, u.avatar, u.status
        FROM blocked_users bu
        JOIN users u ON bu.blocked_id = u.id
        WHERE bu.user_id = ?
        ORDER BY bu.created_at DESC
    `).all(req.userId);
    res.json(blocked);
});

// ==================== STATUS ENDPOINTS ====================

// Create status
app.post('/api/status', authMiddleware, (req, res) => {
    try {
        const { content, type = 'text', background_color, text_color } = req.body;
        
        if (!content && type === 'text') {
            return res.status(400).json({ error: 'Content is required' });
        }

        // Status expires after 24 hours
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);
        
        const statusId = uuidv4();
        db.prepare(`
            INSERT INTO statuses (id, user_id, content, type, background_color, text_color, expires_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(statusId, req.userId, content, type, background_color || null, text_color || null, expiresAt.toISOString());

        const status = db.prepare(`
            SELECT s.*, u.name, u.avatar, u.phone
            FROM statuses s
            JOIN users u ON s.user_id = u.id
            WHERE s.id = ?
        `).get(statusId);

        // Emit to all contacts
        const contacts = db.prepare(`
            SELECT contact_id FROM contacts WHERE user_id = ?
        `).all(req.userId);
        
        contacts.forEach(contact => {
            const contactSocketId = activeUsers.get(contact.contact_id);
            if (contactSocketId) {
                io.to(contactSocketId).emit('new_status', status);
            }
        });

        res.json(status);
    } catch (error) {
        console.error('Create status error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get all statuses for contacts (that haven't expired)
app.get('/api/status/list', authMiddleware, (req, res) => {
    try {
        const now = new Date().toISOString();
        
        // Get all contacts (both where user is contact_id and where user is user_id)
        const contactsAsUser = db.prepare('SELECT DISTINCT contact_id as id FROM contacts WHERE user_id = ?').all(req.userId);
        const contactsAsContact = db.prepare('SELECT DISTINCT user_id as id FROM contacts WHERE contact_id = ?').all(req.userId);
        
        // Combine and get unique contact IDs
        const contactIds = new Set();
        contactsAsUser.forEach(c => {
            if (c.id && c.id !== req.userId) contactIds.add(c.id);
        });
        contactsAsContact.forEach(c => {
            if (c.id && c.id !== req.userId) contactIds.add(c.id);
        });
        contactIds.add(req.userId); // Include own statuses

        const contactIdsArray = Array.from(contactIds);
        
        if (contactIdsArray.length === 0) {
            return res.json([]);
        }

        // Get statuses grouped by user
        const statusesByUser = {};
        
        contactIdsArray.forEach(userId => {
            try {
                const userStatuses = db.prepare(`
                    SELECT s.*, u.name, u.avatar, u.phone,
                        (SELECT COUNT(*) FROM status_views sv WHERE sv.status_id = s.id) as view_count,
                        (SELECT COUNT(*) FROM status_views sv WHERE sv.status_id = s.id AND sv.viewer_id = ?) as viewed_by_me
                    FROM statuses s
                    JOIN users u ON s.user_id = u.id
                    WHERE s.user_id = ? AND s.expires_at > ?
                    ORDER BY s.created_at DESC
                `).all(req.userId, userId, now);
                
                if (userStatuses.length > 0) {
                    if (!statusesByUser[userId]) {
                        const user = db.prepare('SELECT id, name, avatar, phone FROM users WHERE id = ?').get(userId);
                        if (user) {
                            statusesByUser[userId] = {
                                user: {
                                    id: user.id,
                                    name: user.name,
                                    avatar: user.avatar,
                                    phone: user.phone
                                },
                                statuses: []
                            };
                        }
                    }
                    if (statusesByUser[userId]) {
                        statusesByUser[userId].statuses = userStatuses;
                    }
                }
            } catch (err) {
                console.error(`Error loading statuses for user ${userId}:`, err);
            }
        });

        // Convert to array and sort by most recent status
        const result = Object.values(statusesByUser).sort((a, b) => {
            if (!a.statuses || !b.statuses || a.statuses.length === 0 || b.statuses.length === 0) return 0;
            const aLatest = new Date(a.statuses[0].created_at);
            const bLatest = new Date(b.statuses[0].created_at);
            return bLatest - aLatest;
        });

        res.json(result);
    } catch (error) {
        console.error('Get status list error:', error);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});

// View status (mark as viewed)
app.post('/api/status/:statusId/view', authMiddleware, (req, res) => {
    try {
        const { statusId } = req.params;
        
        const status = db.prepare('SELECT * FROM statuses WHERE id = ?').get(statusId);
        if (!status) {
            return res.status(404).json({ error: 'Status not found' });
        }

        // Check if already viewed
        const existing = db.prepare('SELECT id FROM status_views WHERE status_id = ? AND viewer_id = ?')
            .get(statusId, req.userId);
        
        if (!existing) {
            const viewId = uuidv4();
            db.prepare(`
                INSERT INTO status_views (id, status_id, viewer_id)
                VALUES (?, ?, ?)
            `).run(viewId, statusId, req.userId);

            // Notify status owner
            const ownerSocketId = activeUsers.get(status.user_id);
            if (ownerSocketId) {
                io.to(ownerSocketId).emit('status_viewed', { statusId, viewerId: req.userId });
            }
        }

        res.json({ success: true });
    } catch (error) {
        console.error('View status error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get status viewers
app.get('/api/status/:statusId/viewers', authMiddleware, (req, res) => {
    try {
        const { statusId } = req.params;
        
        const status = db.prepare('SELECT user_id FROM statuses WHERE id = ?').get(statusId);
        if (!status || status.user_id !== req.userId) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const viewers = db.prepare(`
            SELECT sv.*, u.name, u.avatar, u.phone
            FROM status_views sv
            JOIN users u ON sv.viewer_id = u.id
            WHERE sv.status_id = ?
            ORDER BY sv.viewed_at DESC
        `).all(statusId);

        res.json(viewers);
    } catch (error) {
        console.error('Get status viewers error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete status
app.delete('/api/status/:statusId', authMiddleware, (req, res) => {
    try {
        const { statusId } = req.params;
        
        const status = db.prepare('SELECT user_id FROM statuses WHERE id = ?').get(statusId);
        if (!status || status.user_id !== req.userId) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        db.prepare('DELETE FROM status_views WHERE status_id = ?').run(statusId);
        db.prepare('DELETE FROM statuses WHERE id = ?').run(statusId);

        // Notify contacts
        const contacts = db.prepare('SELECT contact_id FROM contacts WHERE user_id = ?').all(req.userId);
        contacts.forEach(contact => {
            const contactSocketId = activeUsers.get(contact.contact_id);
            if (contactSocketId) {
                io.to(contactSocketId).emit('status_deleted', { statusId });
            }
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Delete status error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Set status privacy
app.post('/api/status/privacy', authMiddleware, (req, res) => {
    try {
        const { privacy_type = 'all' } = req.body;
        
        const existing = db.prepare('SELECT id FROM status_privacy WHERE user_id = ?').get(req.userId);
        
        if (existing) {
            db.prepare('UPDATE status_privacy SET privacy_type = ? WHERE user_id = ?')
                .run(privacy_type, req.userId);
        } else {
            db.prepare('INSERT INTO status_privacy (id, user_id, privacy_type) VALUES (?, ?, ?)')
                .run(uuidv4(), req.userId, privacy_type);
        }

        res.json({ success: true, privacy_type });
    } catch (error) {
        console.error('Set status privacy error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==================== SOCKET.IO ====================

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    const emitToUser = (userId, event, payload) => {
        const targetSocketId = activeUsers.get(userId);
        if (targetSocketId) {
            io.to(targetSocketId).emit(event, payload);
            return true;
        }
        return false;
    };

    // Authenticate socket
    socket.on('authenticate', (token) => {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            socket.userId = decoded.userId;
            activeUsers.set(decoded.userId, socket.id);
            
            // Update user online status
            db.prepare('UPDATE users SET is_online = 1, last_seen = datetime("now") WHERE id = ?').run(decoded.userId);
            
            // Get all users this person has chats with
            const chatPartners = db.prepare(`
                SELECT DISTINCT cp2.user_id 
                FROM chat_participants cp1
                JOIN chat_participants cp2 ON cp1.chat_id = cp2.chat_id
                WHERE cp1.user_id = ? AND cp2.user_id != ?
            `).all(decoded.userId, decoded.userId);
            
            // Notify all chat partners about online status
            chatPartners.forEach(partner => {
                const partnerSocketId = activeUsers.get(partner.user_id);
                if (partnerSocketId) {
                    io.to(partnerSocketId).emit('user_online', { userId: decoded.userId });
                }
            });

            // Join user's chat rooms
            const chats = db.prepare(`
                SELECT chat_id FROM chat_participants WHERE user_id = ?
            `).all(decoded.userId);
            
            chats.forEach(chat => {
                socket.join(chat.chat_id);
            });

            // Deliver pending call if any
            const pending = pendingCalls.get(decoded.userId);
            if (pending) {
                io.to(socket.id).emit('call_incoming', pending.payload);
                emitToUser(pending.callerId, 'call_ringing', { targetId: decoded.userId, ringing: true });
                clearTimeout(pending.timeoutId);
                pendingCalls.delete(decoded.userId);
            }

            socket.emit('authenticated', { success: true });
        } catch (error) {
            socket.emit('authenticated', { success: false, error: 'Invalid token' });
        }
    });

    // Join chat room
    socket.on('join_chat', (chatId) => {
        socket.join(chatId);
    });

    // Leave chat room
    socket.on('leave_chat', (chatId) => {
        socket.leave(chatId);
    });

    // Send message
    socket.on('send_message', (data) => {
        const { chatId, content, type = 'text', caption, duration } = data;

        if (!socket.userId || !chatId || !content) {
            return socket.emit('error', { message: 'Invalid message data' });
        }

        // Verify user is participant
        const participant = db.prepare(`
            SELECT id FROM chat_participants WHERE chat_id = ? AND user_id = ?
        `).get(chatId, socket.userId);

        if (!participant) {
            return socket.emit('error', { message: 'Not a participant' });
        }

        const otherParticipant = db.prepare(`
            SELECT user_id FROM chat_participants WHERE chat_id = ? AND user_id != ?
        `).get(chatId, socket.userId);

        if (otherParticipant) {
            if (isBlocked(socket.userId, otherParticipant.user_id) || isBlocked(otherParticipant.user_id, socket.userId)) {
                return socket.emit('error', { message: 'Messaging unavailable' });
            }
        }

        const messageId = uuidv4();
        const now = new Date().toISOString();

        db.prepare(`
            INSERT INTO messages (id, chat_id, sender_id, content, type, status, created_at)
            VALUES (?, ?, ?, ?, ?, 'sent', ?)
        `).run(messageId, chatId, socket.userId, content, type, now);

        let message = db.prepare(`
            SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.id = ?
        `).get(messageId);

        // Add extra fields for special message types
        if (caption) message.caption = caption;
        if (duration) message.duration = duration;
        message.is_starred = 0;

        if (otherParticipant) {
            const recipientSocketId = activeUsers.get(otherParticipant.user_id);
            if (recipientSocketId) {
                // Update to delivered
                db.prepare('UPDATE messages SET status = ? WHERE id = ?').run('delivered', messageId);
                message.status = 'delivered';
            }
        }

        // Broadcast to chat room
        io.to(chatId).emit('new_message', message);
    });

    // ==================== CALL EVENTS ====================
    socket.on('call_request', (data) => {
        const { targetId, callType = 'audio', chatId } = data || {};
        if (!socket.userId || !targetId || !chatId) {
            return;
        }

        if (isBlocked(socket.userId, targetId) || isBlocked(targetId, socket.userId)) {
            return socket.emit('call_unavailable', { targetId, reason: 'blocked' });
        }

        const payload = {
            from: socket.userId,
            callType,
            chatId,
            timestamp: new Date().toISOString()
        };

        let delivered = false;
        const targetSocketId = activeUsers.get(targetId);
        if (targetSocketId) {
            io.to(targetSocketId).emit('call_incoming', payload);
            delivered = true;
        } else {
            const room = io.sockets.adapter.rooms.get(chatId);
            const hasPeer = room ? [...room].some(id => id !== socket.id) : false;
            if (hasPeer) {
                socket.to(chatId).emit('call_incoming', payload);
                delivered = true;
            }
        }

        if (delivered) {
            socket.emit('call_ringing', { targetId, ringing: true });
        } else {
            // store pending call for when user returns
            if (pendingCalls.has(targetId)) {
                const existing = pendingCalls.get(targetId);
                clearTimeout(existing.timeoutId);
            }
            const timeoutId = setTimeout(() => pendingCalls.delete(targetId), 30000); // expire after 30s
            pendingCalls.set(targetId, {
                payload,
                callerId: socket.userId,
                timeoutId
            });
        }
    });

    socket.on('call_answer', (data) => {
        const { callerId, accepted, chatId } = data || {};
        if (!socket.userId || !callerId) return;
        if (pendingCalls.has(socket.userId)) {
            const pending = pendingCalls.get(socket.userId);
            clearTimeout(pending.timeoutId);
            pendingCalls.delete(socket.userId);
        }

        if (!emitToUser(callerId, 'call_answered', {
            from: socket.userId,
            accepted,
            chatId
        })) {
            socket.emit('call_unavailable', { targetId: callerId, reason: 'caller_offline' });
        }
    });

    socket.on('call_ice_candidate', (data) => {
        const { targetId, candidate } = data || {};
        if (!socket.userId || !targetId || !candidate) return;
        emitToUser(targetId, 'call_ice_candidate', {
            from: socket.userId,
            candidate
        });
    });

    socket.on('call_sdp', (data) => {
        const { targetId, description } = data || {};
        if (!socket.userId || !targetId || !description) return;
        emitToUser(targetId, 'call_sdp', {
            from: socket.userId,
            description
        });
    });

    socket.on('call_end', (data) => {
        const { targetId, reason } = data || {};
        if (!socket.userId || !targetId) return;
        if (pendingCalls.has(targetId)) {
            const pending = pendingCalls.get(targetId);
            clearTimeout(pending.timeoutId);
            pendingCalls.delete(targetId);
        }
        emitToUser(targetId, 'call_ended', {
            from: socket.userId,
            reason: reason || 'hangup'
        });
    });

    // Typing indicator
    socket.on('typing', (data) => {
        const { chatId, isTyping } = data;
        socket.to(chatId).emit('user_typing', {
            userId: socket.userId,
            chatId,
            isTyping
        });
    });

    // Mark messages as read
    socket.on('mark_read', (data) => {
        const { chatId } = data;

        if (!socket.userId || !chatId) return;

        db.prepare(`
            UPDATE messages SET status = 'read' 
            WHERE chat_id = ? AND sender_id != ? AND status != 'read'
        `).run(chatId, socket.userId);

        // Notify sender about read receipts
        const otherParticipant = db.prepare(`
            SELECT user_id FROM chat_participants WHERE chat_id = ? AND user_id != ?
        `).get(chatId, socket.userId);

        if (otherParticipant) {
            const senderSocketId = activeUsers.get(otherParticipant.user_id);
            if (senderSocketId) {
                io.to(senderSocketId).emit('messages_read', { chatId, readBy: socket.userId });
            }
        }
    });

    // Disconnect
    socket.on('disconnect', () => {
        if (socket.userId) {
            activeUsers.delete(socket.userId);
            
            // Update user offline status
            const now = new Date().toISOString();
            db.prepare('UPDATE users SET is_online = 0, last_seen = ? WHERE id = ?').run(now, socket.userId);
            
            // Get all users this person has chats with
            const chatPartners = db.prepare(`
                SELECT DISTINCT cp2.user_id 
                FROM chat_participants cp1
                JOIN chat_participants cp2 ON cp1.chat_id = cp2.chat_id
                WHERE cp1.user_id = ? AND cp2.user_id != ?
            `).all(socket.userId, socket.userId);
            
            // Notify all chat partners about offline status
            chatPartners.forEach(partner => {
                const partnerSocketId = activeUsers.get(partner.user_id);
                if (partnerSocketId) {
                    io.to(partnerSocketId).emit('user_offline', { 
                        userId: socket.userId,
                        lastSeen: now
                    });
                }
            });
        }
        console.log('User disconnected:', socket.id);
    });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
async function startServer() {
    await initDatabase();
    db = dbHelper;
    
    server.listen(PORT, HOST, () => {
        console.log(`🚀 VibeLink server running on http://localhost:${PORT}`);
        console.log(`📱 On your network: http://${getLocalIP()}:${PORT}`);
    });
}

function getLocalIP() {
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                return net.address;
            }
        }
    }
    return 'localhost';
}

startServer();
