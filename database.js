const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'whatsapp.db');

let db = null;

// Initialize database
async function initDatabase() {
    const SQL = await initSqlJs();
    
    // Try to load existing database
    try {
        if (fs.existsSync(DB_PATH)) {
            const buffer = fs.readFileSync(DB_PATH);
            db = new SQL.Database(buffer);
        } else {
            db = new SQL.Database();
        }
    } catch (error) {
        console.log('Creating new database...');
        db = new SQL.Database();
    }
    
    // Create tables
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            phone TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            avatar TEXT,
            status TEXT DEFAULT 'Vibing on VibeLink',
            is_online INTEGER DEFAULT 0,
            last_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS contacts (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            contact_id TEXT NOT NULL,
            nickname TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, contact_id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS chats (
            id TEXT PRIMARY KEY,
            is_group INTEGER DEFAULT 0,
            group_name TEXT,
            group_avatar TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS chat_participants (
            id TEXT PRIMARY KEY,
            chat_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(chat_id, user_id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            chat_id TEXT NOT NULL,
            sender_id TEXT NOT NULL,
            content TEXT NOT NULL,
            type TEXT DEFAULT 'text',
            status TEXT DEFAULT 'sent',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            is_edited INTEGER DEFAULT 0,
            edited_at DATETIME,
            edit_count INTEGER DEFAULT 0
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS chat_clears (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            chat_id TEXT NOT NULL,
            cleared_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, chat_id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS blocked_users (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            blocked_id TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, blocked_id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS starred_messages (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            message_id TEXT NOT NULL,
            starred_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, message_id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS deleted_messages (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            message_id TEXT NOT NULL,
            deleted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, message_id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS message_reactions (
            id TEXT PRIMARY KEY,
            message_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            emoji TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(message_id, user_id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS statuses (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            content TEXT,
            type TEXT DEFAULT 'text',
            background_color TEXT,
            text_color TEXT,
            expires_at DATETIME NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS status_views (
            id TEXT PRIMARY KEY,
            status_id TEXT NOT NULL,
            viewer_id TEXT NOT NULL,
            viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(status_id, viewer_id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS status_privacy (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            privacy_type TEXT DEFAULT 'all',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id)
        )
    `);
    
    // Create indexes
    try {
        db.run('CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(chat_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at)');
        db.run('CREATE INDEX IF NOT EXISTS idx_contacts_user ON contacts(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_chat_participants_chat ON chat_participants(chat_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_chat_participants_user ON chat_participants(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_chat_clears_user ON chat_clears(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_chat_clears_chat ON chat_clears(chat_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_blocked_users_user ON blocked_users(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_blocked_users_target ON blocked_users(blocked_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_starred_messages_user ON starred_messages(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_starred_messages_message ON starred_messages(message_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_deleted_messages_user ON deleted_messages(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_deleted_messages_message ON deleted_messages(message_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_reactions_message ON message_reactions(message_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_reactions_user ON message_reactions(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_statuses_user ON statuses(user_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_statuses_expires ON statuses(expires_at)');
        db.run('CREATE INDEX IF NOT EXISTS idx_status_views_status ON status_views(status_id)');
        db.run('CREATE INDEX IF NOT EXISTS idx_status_views_viewer ON status_views(viewer_id)');
    } catch (e) {
        // Indexes might already exist
    }

    const alterStatements = [
        "ALTER TABLE messages ADD COLUMN is_edited INTEGER DEFAULT 0",
        "ALTER TABLE messages ADD COLUMN edited_at DATETIME",
        "ALTER TABLE messages ADD COLUMN edit_count INTEGER DEFAULT 0"
    ];
    alterStatements.forEach(stmt => {
        try {
            db.run(stmt);
        } catch (e) {
            // Column probably exists already
        }
    });
    
    // Save to file
    saveDatabase();
    
    console.log('✅ Database initialized successfully');
    return db;
}

// Save database to file
function saveDatabase() {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(DB_PATH, buffer);
    }
}

// Helper to prepare and run statements
const dbHelper = {
    prepare: (sql) => {
        return {
            run: (...params) => {
                try {
                    db.run(sql, params);
                    saveDatabase();
                } catch (error) {
                    console.error('DB run error:', error.message);
                    throw error;
                }
            },
            get: (...params) => {
                try {
                    const stmt = db.prepare(sql);
                    stmt.bind(params);
                    if (stmt.step()) {
                        const row = stmt.getAsObject();
                        stmt.free();
                        return row;
                    }
                    stmt.free();
                    return undefined;
                } catch (error) {
                    console.error('DB get error:', error.message);
                    return undefined;
                }
            },
            all: (...params) => {
                try {
                    const results = [];
                    const stmt = db.prepare(sql);
                    stmt.bind(params);
                    while (stmt.step()) {
                        results.push(stmt.getAsObject());
                    }
                    stmt.free();
                    return results;
                } catch (error) {
                    console.error('DB all error:', error.message);
                    return [];
                }
            }
        };
    },
    
    exec: (sql) => {
        db.run(sql);
        saveDatabase();
    },
    
    getDb: () => db
};

module.exports = { initDatabase, dbHelper, saveDatabase };
