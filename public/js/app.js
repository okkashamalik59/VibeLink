// ==================== App State ====================
const state = {
    user: null,
    token: null,
    socket: null,
    currentChat: null,
    chats: [],
    contacts: [],
    typingTimeout: null,
    mediaRecorder: null,
    audioChunks: [],
    recordingStartTime: null,
    recordingInterval: null,
    settings: {
        notifications: true,
        sound: true,
        onlineStatus: true,
        readReceipts: true
    },
    blockedContacts: {},
    blockedContactsList: [],
    editingMessageId: null,
    editingOriginalText: '',
    call: {
        peerConnection: null,
        localStream: null,
        remoteStream: null,
        targetId: null,
        chatId: null,
        type: 'audio',
        isCaller: false,
        pending: null,
        ringing: false,
        timer: null,
        ringtone: null
    },
    status: {
        list: [],
        currentViewer: {
            userId: null,
            statusIndex: 0,
            statuses: []
        },
        autoPlayInterval: null,
        selectedColor: '#FFFFFF',
        selectedBg: '#667781'
    }
};

const EDIT_WINDOW_MS = 60 * 60 * 1000;
const QUICK_REACTIONS = ['👍','❤️','😂','😮','😢','🙏'];
let activeReactionPicker = null;
let notificationPermission = 'default';

const RTC_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        {
            urls: [
                'turn:global.relay.metered.ca:80',
                'turn:global.relay.metered.ca:80?transport=tcp',
                'turn:global.relay.metered.ca:443',
                'turn:global.relay.metered.ca:443?transport=tcp',
                'turns:global.relay.metered.ca:443',
                'turns:global.relay.metered.ca:443?transport=tcp'
            ],
            username: 'openrelayproject',
            credential: 'openrelayproject'
        }
    ]
};

// ==================== Emoji Data ====================
const emojis = {
    smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖'],
    people: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🦷', '🦴', '👀', '👁️', '👅', '👄', '👶', '🧒', '👦', '👧', '🧑', '👱', '👨', '🧔', '👩', '🧓', '👴', '👵', '🙍', '🙎', '🙅', '🙆', '💁', '🙋', '🧏', '🙇', '🤦', '🤷', '👮', '🕵️', '💂', '👷', '🤴', '👸', '👳', '👲', '🧕', '🤵', '👰', '🤰', '🤱', '👼', '🎅', '🤶'],
    animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐻‍❄️', '🐨', '🐯', '🦁', '🐮', '🐷', '🐽', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🦙', '🐐', '🦌', '🐕', '🐩', '🦮', '🐕‍🦺', '🐈', '🐈‍⬛', '🐓', '🦃', '🦚', '🦜', '🦢', '🦩', '🕊️', '🐇', '🦝', '🦨', '🦡', '🦦', '🦥'],
    food: ['🍕', '🍔', '🍟', '🌭', '🍿', '🧂', '🥓', '🥚', '🍳', '🧇', '🥞', '🧈', '🍞', '🥐', '🥖', '🥨', '🧀', '🥗', '🥙', '🥪', '🌮', '🌯', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '🍼', '☕', '🍵', '🧃', '🥤', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉', '🍾', '🧊', '🥄', '🍴', '🍽️', '🥣', '🥡', '🥢', '🧆'],
    activities: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️', '🤼', '🤸', '⛹️', '🤺', '🤾', '🏌️', '🏇', '🧘', '🏄', '🏊', '🤽', '🚣', '🧗', '🚵', '🚴', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🎫', '🎟️', '🎪', '🤹', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺', '🎸', '🪕', '🎻', '🎲', '♟️', '🎯', '🎳', '🎮', '🎰', '🧩'],
    travel: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🚚', '🚛', '🚜', '🦯', '🦽', '🦼', '🛴', '🚲', '🛵', '🏍️', '🛺', '🚨', '🚔', '🚍', '🚘', '🚖', '🚡', '🚠', '🚟', '🚃', '🚋', '🚞', '🚝', '🚄', '🚅', '🚈', '🚂', '🚆', '🚇', '🚊', '🚉', '✈️', '🛫', '🛬', '🛩️', '💺', '🛰️', '🚀', '🛸', '🚁', '🛶', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚢', '⚓', '⛽', '🚧', '🚦', '🚥', '🚏', '🗺️', '🗿', '🗽', '🗼', '🏰', '🏯', '🏟️', '🎡', '🎢', '🎠', '⛲', '⛱️', '🏖️', '🏝️', '🏜️', '🌋', '⛰️', '🏔️', '🗻', '🏕️', '⛺', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏭', '🏢', '🏬', '🏣', '🏤', '🏥', '🏦', '🏨', '🏪', '🏫', '🏩', '💒', '🏛️', '⛪', '🕌', '🕍', '🛕'],
    objects: ['💡', '🔦', '🏮', '🪔', '📱', '📲', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '💽', '💾', '💿', '📀', '🧮', '🎥', '🎞️', '📽️', '🎬', '📺', '📷', '📸', '📹', '📼', '🔍', '🔎', '🕯️', '💵', '💴', '💶', '💷', '💰', '💳', '💎', '⚖️', '🧰', '🔧', '🔨', '⚒️', '🛠️', '⛏️', '🔩', '⚙️', '🧱', '⛓️', '🧲', '🔫', '💣', '🧨', '🪓', '🔪', '🗡️', '⚔️', '🛡️', '🚬', '⚰️', '⚱️', '🏺', '🔮', '📿', '🧿', '💈', '⚗️', '🔭', '🔬', '🕳️', '🩹', '🩺', '💊', '💉', '🩸', '🧬', '🦠', '🧫', '🧪', '🌡️', '🧹', '🧺', '🧻', '🚽', '🚰', '🚿', '🛁', '🛀', '🧼', '🪒', '🧽', '🧴', '🛎️', '🔑', '🗝️', '🚪', '🪑', '🛋️', '🛏️', '🛌', '🧸', '🖼️', '🛍️', '🛒', '🎁', '🎈', '🎏', '🎀', '🎊', '🎉', '🎎', '🏮', '🎐', '🧧', '✉️', '📩', '📨', '📧', '💌', '📥', '📤', '📦', '🏷️', '📪', '📫', '📬', '📭', '📮', '📯', '📜', '📃', '📄', '📑', '🧾', '📊', '📈', '📉', '🗒️', '🗓️', '📆', '📅', '🗑️', '📇', '🗃️', '🗳️', '🗄️', '📋', '📁', '📂', '🗂️', '🗞️', '📰', '📓', '📔', '📒', '📕', '📗', '📘', '📙', '📚', '📖', '🔖', '🧷', '🔗', '📎', '🖇️', '📐', '📏', '🧮', '📌', '📍', '✂️', '🖊️', '🖋️', '✒️', '🖌️', '🖍️', '📝', '✏️', '🔍', '🔎', '🔏', '🔐', '🔒', '🔓'],
    symbols: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '🆚', '💮', '🉐', '㊙️', '㊗️', '🈴', '🈵', '🈹', '🈲', '🅰️', '🅱️', '🆎', '🆑', '🅾️', '🆘', '❌', '⭕', '🛑', '⛔', '📛', '🚫', '💯', '💢', '♨️', '🚷', '🚯', '🚳', '🚱', '🔞', '📵', '🚭', '❗', '❕', '❓', '❔', '‼️', '⁉️', '🔅', '🔆', '〽️', '⚠️', '🚸', '🔱', '⚜️', '🔰', '♻️', '✅', '🈯', '💹', '❇️', '✳️', '❎', '🌐', '💠', 'Ⓜ️', '🌀', '💤', '🏧', '🚾', '♿', '🅿️', '🈳', '🈂️', '🛂', '🛃', '🛄', '🛅', '🚹', '🚺', '🚼', '⚧', '🚻', '🚮', '🎦', '📶', '🈁', '🔣', 'ℹ️', '🔤', '🔡', '🔠', '🆖', '🆗', '🆙', '🆒', '🆕', '🆓', '0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟', '🔢', '#️⃣', '*️⃣', '⏏️', '▶️', '⏸️', '⏯️', '⏹️', '⏺️', '⏭️', '⏮️', '⏩', '⏪', '⏫', '⏬', '◀️', '🔼', '🔽', '➡️', '⬅️', '⬆️', '⬇️', '↗️', '↘️', '↙️', '↖️', '↕️', '↔️', '↪️', '↩️', '⤴️', '⤵️', '🔀', '🔁', '🔂', '🔄', '🔃', '🎵', '🎶', '➕', '➖', '➗', '✖️', '♾️', '💲', '💱', '™️', '©️', '®️', '〰️', '➰', '➿', '🔚', '🔙', '🔛', '🔝', '🔜', '✔️', '☑️', '🔘', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '🔺', '🔻', '🔸', '🔹', '🔶', '🔷', '🔳', '🔲', '▪️', '▫️', '◾', '◽', '◼️', '◻️', '🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '⬛', '⬜', '🟫', '🔈', '🔇', '🔉', '🔊', '🔔', '🔕', '📣', '📢', '👁️‍🗨️', '💬', '💭', '🗯️', '♠️', '♣️', '♥️', '♦️', '🃏', '🎴', '🀄', '🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛', '🕜', '🕝', '🕞', '🕟', '🕠', '🕡', '🕢', '🕣', '🕤', '🕥', '🕦', '🕧']
};

// ==================== DOM Elements ====================
const elements = {
    // Auth
    authContainer: document.getElementById('auth-container'),
    chatContainer: document.getElementById('chat-container'),
    loginForm: document.getElementById('login-form'),
    registerForm: document.getElementById('register-form'),
    
    // Sidebar
    userAvatar: document.getElementById('user-avatar'),
    userName: document.getElementById('user-name'),
    userStatus: document.getElementById('user-status'),
    chatList: document.getElementById('chat-list'),
    emptyChats: document.getElementById('empty-chats'),
    searchChats: document.getElementById('search-chats'),
    
    // Chat Area
    chatArea: document.getElementById('chat-area'),
    chatDefault: document.getElementById('chat-default'),
    activeChat: document.getElementById('active-chat'),
    chatAvatar: document.getElementById('chat-avatar'),
    chatName: document.getElementById('chat-name'),
    chatStatus: document.getElementById('chat-status'),
    messagesContainer: document.getElementById('messages-container'),
    messageInput: document.getElementById('message-input'),
    sendBtn: document.getElementById('send-btn'),
    voiceBtn: document.getElementById('voice-btn'),
    typingIndicator: document.getElementById('typing-indicator'),
    
    // Emoji
    emojiBtn: document.getElementById('emoji-btn'),
    emojiPicker: document.getElementById('emoji-picker'),
    emojiList: document.getElementById('emoji-list'),
    emojiSearch: document.getElementById('emoji-search'),
    
    // Attachments
    attachBtn: document.getElementById('attach-btn'),
    attachMenu: document.getElementById('attach-menu'),
    imageInput: document.getElementById('image-input'),
    documentInput: document.getElementById('document-input'),
    editBanner: document.getElementById('edit-banner'),
    editBannerText: document.getElementById('edit-banner-text'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    
    // Voice Recording
    voiceRecording: document.getElementById('voice-recording'),
    recordingTime: document.getElementById('recording-time'),
    cancelRecording: document.getElementById('cancel-recording'),
    sendRecording: document.getElementById('send-recording'),
    
    // Modals
    newChatModal: document.getElementById('new-chat-modal'),
    profileModal: document.getElementById('profile-modal'),
    contactModal: document.getElementById('contact-modal'),
    settingsModal: document.getElementById('settings-modal'),
    imagePreviewModal: document.getElementById('image-preview-modal'),
    imageViewer: document.getElementById('image-viewer'),
    searchPhone: document.getElementById('search-phone'),
    searchResult: document.getElementById('search-result'),
    contactsList: document.getElementById('contacts-list'),
    callOverlay: document.getElementById('call-overlay'),
    callAvatar: document.getElementById('call-avatar'),
    callName: document.getElementById('call-name'),
    callStatusText: document.getElementById('call-status-text'),
    callAcceptBtn: document.getElementById('call-accept-btn'),
    callDeclineBtn: document.getElementById('call-decline-btn'),
    callMuteBtn: document.getElementById('call-mute-btn'),
    callVideoToggle: document.getElementById('call-video-toggle'),
    closeCallOverlay: document.getElementById('close-call-overlay'),
    remoteVideo: document.getElementById('remote-video'),
    localVideo: document.getElementById('local-video'),
    
    // Status
    statusBtn: document.getElementById('status-btn'),
    statusListContainer: document.getElementById('status-list-container'),
    statusList: document.getElementById('status-list'),
    myStatusItem: document.getElementById('my-status-item'),
    myStatusAvatar: document.getElementById('my-status-avatar'),
    addStatusBtn: document.getElementById('add-status-btn'),
    statusViewer: document.getElementById('status-viewer'),
    statusViewerAvatar: document.getElementById('status-viewer-avatar'),
    statusViewerName: document.getElementById('status-viewer-name'),
    statusViewerTime: document.getElementById('status-viewer-time'),
    statusViewerContent: document.getElementById('status-viewer-content'),
    statusDisplay: document.getElementById('status-display'),
    statusProgressBars: document.getElementById('status-progress-bars'),
    closeStatusViewer: document.getElementById('close-status-viewer'),
    prevStatusBtn: document.getElementById('prev-status-btn'),
    nextStatusBtn: document.getElementById('next-status-btn'),
    statusReplyBtn: document.getElementById('status-reply-btn'),
    statusViewersBtn: document.getElementById('status-viewers-btn'),
    statusViewersText: document.getElementById('status-viewers-text'),
    statusViewersList: document.getElementById('status-viewers-list'),
    viewersListContent: document.getElementById('viewers-list-content'),
    closeViewersList: document.getElementById('close-viewers-list'),
    statusViewerMenuBtn: document.getElementById('status-viewer-menu-btn'),
    statusViewerMenu: document.getElementById('status-viewer-menu'),
    deleteStatusBtn: document.getElementById('delete-status-btn'),
    statusViewersList: document.getElementById('status-viewers-list'),
    viewersListContent: document.getElementById('viewers-list-content'),
    closeViewersList: document.getElementById('close-viewers-list'),
    statusViewersModal: document.getElementById('status-viewers-modal'),
    closeStatusViewers: document.getElementById('close-status-viewers'),
    viewersList: document.getElementById('viewers-list'),
    statusCreationModal: document.getElementById('status-creation-modal'),
    closeStatusCreation: document.getElementById('close-status-creation'),
    statusTypeBtns: document.querySelectorAll('.status-type-btn'),
    statusTextEditor: document.getElementById('status-text-editor'),
    statusImageEditor: document.getElementById('status-image-editor'),
    statusTextInput: document.getElementById('status-text-input'),
    statusImageInput: document.getElementById('status-image-input'),
    statusImagePreview: document.getElementById('status-image-preview'),
    statusImagePreviewImg: document.getElementById('status-image-preview-img'),
    selectStatusImageBtn: document.getElementById('select-status-image-btn'),
    removeStatusImage: document.getElementById('remove-status-image'),
    sendStatusBtn: document.getElementById('send-status-btn'),
    colorOptions: document.querySelectorAll('.color-option'),
    bgOptions: document.querySelectorAll('.bg-option'),
    
    // Other
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message'),
    loading: document.getElementById('loading'),
    mainMenu: document.getElementById('main-menu'),
    chatDropdown: document.getElementById('chat-dropdown'),
    sidebar: document.querySelector('.sidebar')
};

// ==================== API Helper ====================
// Use CONFIG if available, otherwise default to empty (relative URLs)
const API_BASE = (typeof CONFIG !== 'undefined' && CONFIG.API_BASE) ? CONFIG.API_BASE : '';
const SOCKET_URL = (typeof CONFIG !== 'undefined' && CONFIG.SOCKET_URL) ? CONFIG.SOCKET_URL : '';

const api = {
    baseUrl: API_BASE,
    
    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (state.token) {
            headers['Authorization'] = `Bearer ${state.token}`;
        }
        
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers
        });
        
        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            // If response is not JSON (e.g., HTML error page)
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        if (!response.ok) {
            const error = new Error(data.error || `HTTP ${response.status}: Something went wrong`);
            error.status = response.status;
            error.statusText = response.statusText;
            throw error;
        }
        
        return data;
    },
    
    get(endpoint) {
        return this.request(endpoint);
    },
    
    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },
    
    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },
    
    delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }
};

// ==================== Utilities ====================
function showToast(message, isError = false) {
    elements.toast.classList.remove('error');
    if (isError) {
        elements.toast.classList.add('error');
        elements.toast.querySelector('i').className = 'fas fa-exclamation-circle';
    } else {
        elements.toast.querySelector('i').className = 'fas fa-check-circle';
    }
    elements.toastMessage.textContent = message;
    elements.toast.classList.add('show');
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

function showLoading() {
    elements.loading.classList.remove('hidden');
}

function hideLoading() {
    elements.loading.classList.add('hidden');
}

function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const oneDay = 24 * 60 * 60 * 1000;
    
    if (diff < oneDay && date.getDate() === now.getDate()) {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    } else if (diff < 2 * oneDay) {
        return 'Yesterday';
    } else if (diff < 7 * oneDay) {
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

function formatMessageTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatLastSeen(dateString) {
    if (!dateString) return 'Offline';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const oneMinute = 60 * 1000;
    const oneHour = 60 * oneMinute;
    const oneDay = 24 * oneHour;
    
    if (diff < oneMinute) {
        return 'last seen just now';
    } else if (diff < oneHour) {
        const mins = Math.floor(diff / oneMinute);
        return `last seen ${mins} minute${mins > 1 ? 's' : ''} ago`;
    } else if (diff < oneDay) {
        return `last seen today at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
    } else {
        return `last seen ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    }
}

function getMessageStatusIcon(status) {
    switch (status) {
        case 'sent':
            return '<i class="fas fa-check"></i>';
        case 'delivered':
            return '<i class="fas fa-check-double"></i>';
        case 'read':
            return '<i class="fas fa-check-double"></i>';
        default:
            return '<i class="fas fa-clock"></i>';
    }
}

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ==================== Storage Helper Functions ====================
function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, value);
        console.log('Saved to localStorage:', key);
        return true;
    } catch (error) {
        console.error('Failed to save to localStorage:', error);
        // Try sessionStorage as fallback
        try {
            sessionStorage.setItem(key, value);
            console.log('Saved to sessionStorage as fallback:', key);
            return true;
        } catch (sessionError) {
            console.error('Failed to save to sessionStorage:', sessionError);
            return false;
        }
    }
}

function getFromStorage(key) {
    try {
        const value = localStorage.getItem(key);
        if (value !== null) {
            console.log('Retrieved from localStorage:', key);
            return value;
        }
    } catch (error) {
        console.error('Failed to read from localStorage:', error);
    }
    
    // Try sessionStorage as fallback
    try {
        const value = sessionStorage.getItem(key);
        if (value !== null) {
            console.log('Retrieved from sessionStorage as fallback:', key);
            return value;
        }
    } catch (sessionError) {
        console.error('Failed to read from sessionStorage:', sessionError);
    }
    
    return null;
}

function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
    } catch (error) {
        console.error('Failed to remove from storage:', error);
    }
}

// ==================== Auth Functions ====================
async function login(phone, password) {
    showLoading();
    try {
        const data = await api.post('/api/auth/login', { phone, password });
        state.token = data.token;
        state.user = data.user;
        
        // Save to storage with error handling
        const tokenSaved = saveToStorage('token', data.token);
        const userSaved = saveToStorage('user', JSON.stringify(data.user));
        
        if (!tokenSaved || !userSaved) {
            console.warn('Failed to save authentication data to storage');
            showToast('Warning: Login data may not persist. Please keep your browser open.', false);
        }
        
        await initializeApp();
        
        // Request notification permission after login
        if ('Notification' in window && Notification.permission === 'default') {
            requestNotificationPermission();
        }
        
        showToast('Welcome back, ' + data.user.name + '!');
    } catch (error) {
        showToast(error.message, true);
    } finally {
        hideLoading();
    }
}

async function register(name, phone, password) {
    showLoading();
    try {
        const data = await api.post('/api/auth/register', { name, phone, password });
        state.token = data.token;
        state.user = data.user;
        
        // Save to storage with error handling
        const tokenSaved = saveToStorage('token', data.token);
        const userSaved = saveToStorage('user', JSON.stringify(data.user));
        
        if (!tokenSaved || !userSaved) {
            console.warn('Failed to save authentication data to storage');
            showToast('Warning: Registration data may not persist. Please keep your browser open.', false);
        }
        
        await initializeApp();
        showToast('Account created successfully!');
    } catch (error) {
        showToast(error.message, true);
    } finally {
        hideLoading();
    }
}

function logout() {
    state.token = null;
    state.user = null;
    state.currentChat = null;
    state.chats = [];
    state.contacts = [];
    
    if (state.socket) {
        state.socket.disconnect();
        state.socket = null;
    }
    
    removeFromStorage('token');
    removeFromStorage('user');
    
    elements.authContainer.classList.remove('hidden');
    elements.chatContainer.classList.add('hidden');
    showToast('Logged out successfully');
}

// ==================== Socket Functions ====================
function initializeSocket() {
    // Use SOCKET_URL from config if available, otherwise connect to same origin
    state.socket = SOCKET_URL ? io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5
    }) : io({
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5
    });
    
    state.socket.on('connect', () => {
        console.log('Socket connected');
        state.socket.emit('authenticate', state.token);
    });
    
    state.socket.on('authenticated', (data) => {
        if (data.success) {
            console.log('Socket authenticated');
        } else {
            console.error('Socket authentication failed:', data.error);
        }
    });
    
    state.socket.on('new_message', (message) => {
        handleNewMessage(message);
    });
    
    state.socket.on('user_typing', (data) => {
        if (state.currentChat && data.chatId === state.currentChat.id) {
            if (data.isTyping) {
                elements.typingIndicator.classList.remove('hidden');
            } else {
                elements.typingIndicator.classList.add('hidden');
            }
        }
    });
    
    state.socket.on('messages_read', (data) => {
        if (state.currentChat && data.chatId === state.currentChat.id) {
            const messages = elements.messagesContainer.querySelectorAll('.message.sent .message-status');
            messages.forEach(status => {
                status.className = 'message-status read';
                status.innerHTML = '<i class="fas fa-check-double"></i>';
            });
        }
    });
    
    state.socket.on('user_online', (data) => {
        console.log('User came online:', data.userId);
        updateUserOnlineStatus(data.userId, true);
    });
    
    state.socket.on('user_offline', (data) => {
        console.log('User went offline:', data.userId);
        updateUserOnlineStatus(data.userId, false, data.lastSeen || new Date().toISOString());
    });

    state.socket.on('call_incoming', (data) => {
        handleIncomingCall(data);
    });

    state.socket.on('call_answered', (data) => {
        handleCallAnswered(data);
    });

    state.socket.on('call_sdp', (data) => {
        handleIncomingSDP(data);
    });

    state.socket.on('call_ice_candidate', (data) => {
        handleIncomingICE(data);
    });

    state.socket.on('call_ringing', (data) => {
        if (state.call.isCaller && data?.targetId === state.call.targetId) {
            updateCallStatus('Ringing...');
        }
    });

    state.socket.on('call_ended', (data) => {
        const { from, reason } = data || {};
        if (from === state.call.targetId || from === state.call.pending?.from) {
            showToast('Call ended');
            hideCallOverlay();
        }
    });

    state.socket.on('call_unavailable', (data) => {
        if (data?.reason && data.reason !== 'offline') {
            showToast('User is unavailable for call', true);
            hideCallOverlay();
        }
    });

    state.socket.on('message_edited', (data) => {
        applyEditedMessage(data);
    });

    state.socket.on('message_reacted', (data) => {
        updateMessageReactions(data.messageId, data.reactions);
    });

    state.socket.on('new_status', (status) => {
        loadStatusList();
    });

    state.socket.on('status_deleted', (data) => {
        loadStatusList();
        if (state.status.currentViewer.userId && state.status.currentViewer.statuses.some(s => s.id === data.statusId)) {
            closeStatusViewer();
        }
    });

    state.socket.on('status_viewed', (data) => {
        // Could update view count if needed
    });

    state.socket.on('disconnect', () => {
        console.log('Socket disconnected');
    });
}

function updateUserOnlineStatus(userId, isOnline, lastSeen = null) {
    // Update current chat header if this user is the current chat participant
    if (state.currentChat && state.currentChat.participant_id === userId) {
        if (isOnline) {
            elements.chatStatus.textContent = 'Online';
            elements.chatStatus.classList.add('online');
            state.currentChat.is_online = true;
        } else {
            const lastSeenTime = lastSeen || new Date().toISOString();
            elements.chatStatus.textContent = formatLastSeen(lastSeenTime);
            elements.chatStatus.classList.remove('online');
            state.currentChat.is_online = false;
            state.currentChat.last_seen = lastSeenTime;
        }
    }
    
    // Update chat list item for this user
    const chatItem = document.querySelector(`.chat-item[data-participant-id="${userId}"]`);
    if (chatItem) {
        // Update the chat in state
        const chatIndex = state.chats.findIndex(c => c.participant_id === userId);
        if (chatIndex !== -1) {
            state.chats[chatIndex].is_online = isOnline;
            if (!isOnline) {
                state.chats[chatIndex].last_seen = lastSeen || new Date().toISOString();
            }
        }
    }
    
    // Update contacts list if modal is open
    const contactItem = document.querySelector(`.contact-item[data-contact-id="${userId}"]`);
    if (contactItem) {
        const contactIndex = state.contacts.findIndex(c => c.id === userId);
        if (contactIndex !== -1) {
            state.contacts[contactIndex].is_online = isOnline;
        }
    }
}

// ==================== Chat Functions ====================
async function loadChats() {
    try {
        state.chats = await api.get('/api/chats');
        renderChatList();
    } catch (error) {
        console.error('Failed to load chats:', error);
    }
}

function renderChatList(filter = '') {
    elements.chatList.innerHTML = '';
    
    let filteredChats = state.chats;
    if (filter) {
        filteredChats = state.chats.filter(chat => 
            chat.participant_name.toLowerCase().includes(filter.toLowerCase())
        );
    }
    
    if (filteredChats.length === 0) {
        elements.emptyChats.classList.remove('hidden');
        elements.chatList.appendChild(elements.emptyChats);
        return;
    }
    
    elements.emptyChats.classList.add('hidden');
    
    filteredChats.forEach(chat => {
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-item' + (chat.unread_count > 0 ? ' unread' : '');
        chatItem.dataset.chatId = chat.id;
        chatItem.dataset.participantId = chat.participant_id;
        
        if (state.currentChat && state.currentChat.id === chat.id) {
            chatItem.classList.add('active');
        }
        
        // Format last message preview
        let messagePreview = chat.last_message || 'Start a conversation';
        if (chat.last_message_type === 'image' || (chat.last_message && chat.last_message.startsWith('data:image'))) {
            messagePreview = '📷 Photo';
        } else if (chat.last_message_type === 'audio' || (chat.last_message && chat.last_message.startsWith('data:audio'))) {
            messagePreview = '🎵 Voice message';
        }
        
        chatItem.innerHTML = `
            <img src="${chat.participant_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}" 
                 alt="${chat.participant_name}" class="avatar">
            <div class="chat-item-content">
                <div class="chat-item-header">
                    <span class="chat-item-name">${chat.participant_name}</span>
                    <span class="chat-item-time">${chat.last_message_time ? formatTime(chat.last_message_time) : ''}</span>
                </div>
                <div class="chat-item-preview">
                    <span class="chat-item-message">${messagePreview}</span>
                    ${chat.unread_count > 0 ? `<span class="chat-item-badge">${chat.unread_count}</span>` : ''}
                </div>
            </div>
        `;
        
        chatItem.addEventListener('click', () => openChat(chat));
        elements.chatList.appendChild(chatItem);
    });
}

async function openChat(chat) {
    state.currentChat = chat;
    cancelEditMode();
    
    // Update UI
    elements.chatDefault.classList.add('hidden');
    elements.activeChat.classList.remove('hidden');
    elements.chatAvatar.src = chat.participant_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default';
    elements.chatName.textContent = chat.participant_name;
    
    if (chat.is_online) {
        elements.chatStatus.textContent = 'Online';
        elements.chatStatus.classList.add('online');
    } else {
        elements.chatStatus.textContent = formatLastSeen(chat.last_seen);
        elements.chatStatus.classList.remove('online');
    }
    
    // Update active state in chat list
    document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.chatId === chat.id) {
            item.classList.add('active');
        }
    });
    
    // Mobile: hide sidebar
    if (window.innerWidth <= 900) {
        elements.sidebar.classList.add('hidden-mobile');
    }
    
    // Join chat room
    state.socket.emit('join_chat', chat.id);
    
    // Load messages
    await loadMessages(chat.id);
    
    // Mark messages as read
    state.socket.emit('mark_read', { chatId: chat.id });
    
    // Update unread count in chat list
    const chatItem = document.querySelector(`.chat-item[data-chat-id="${chat.id}"]`);
    if (chatItem) {
        chatItem.classList.remove('unread');
        const badge = chatItem.querySelector('.chat-item-badge');
        if (badge) badge.remove();
    }
    
    // Focus input
    elements.messageInput.focus();
}

async function loadMessages(chatId) {
    try {
        const messages = await api.get(`/api/messages/${chatId}`);
        renderMessages(messages);
    } catch (error) {
        console.error('Failed to load messages:', error);
    }
}

function renderMessages(messages) {
    elements.messagesContainer.innerHTML = '';
    
    let lastDate = null;
    
    messages.forEach(message => {
        const messageDate = new Date(message.created_at).toDateString();
        
        // Add date divider if needed
        if (messageDate !== lastDate) {
            const divider = document.createElement('div');
            divider.className = 'date-divider';
            divider.innerHTML = `<span>${formatDateDivider(message.created_at)}</span>`;
            elements.messagesContainer.appendChild(divider);
            lastDate = messageDate;
        }
        
        appendMessage(message);
    });
    
    scrollToBottom();
}

function formatDateDivider(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const oneDay = 24 * 60 * 60 * 1000;
    
    if (date.toDateString() === now.toDateString()) {
        return 'Today';
    } else if (diff < 2 * oneDay) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'short', 
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        });
    }
}

function appendMessage(message) {
    const isSent = message.sender_id === state.user.id;
    const isStarred = Boolean(Number(message.is_starred));
    
    const messageEl = document.createElement('div');
    messageEl.className = `message ${isSent ? 'sent' : 'received'}`;
    messageEl.dataset.messageId = message.id;
    
    let content = '';
    
    // Check if content is base64 audio
    const isAudioContent = message.type === 'audio' || 
                          (message.content && message.content.startsWith('data:audio'));
    const isImageContent = message.type === 'image' || 
                          (message.content && message.content.startsWith('data:image'));
    
    const canEdit = isSent && message.type === 'text' && canEditWindow(message.created_at) && !Number(message.is_edited);

    if (isImageContent) {
        const imgSrc = message.content.replace(/'/g, "\\'");
        content = `
            <img src="${message.content}" alt="Image" class="message-image" data-src="${message.content}">
            ${message.caption ? `<div class="message-caption">${escapeHtml(message.caption)}</div>` : ''}
        `;
    } else if (isAudioContent) {
        const audioId = 'audio-' + message.id;
        content = `
            <div class="audio-message" data-audio-src="${message.content}">
                <button class="audio-play-btn" data-audio-id="${audioId}">
                    <i class="fas fa-play"></i>
                </button>
                <div class="audio-progress-container">
                    <div class="audio-progress">
                        <div class="audio-progress-bar" id="progress-${audioId}"></div>
                    </div>
                </div>
                <span class="audio-duration" id="duration-${audioId}">${message.duration || '0:00'}</span>
                <audio id="${audioId}" src="${message.content}" preload="metadata"></audio>
            </div>
        `;
    } else {
        content = `<span class="message-text">${escapeHtml(message.content)}</span>`;
    }
    
    messageEl.innerHTML = `
        <div class="message-bubble">
            ${content}<span class="message-meta"><span class="message-time">${formatMessageTime(message.created_at)}</span>${isSent ? `<span class="message-status ${message.status}">${getMessageStatusIcon(message.status)}</span>` : ''}${message.is_edited ? '<span class="edited-tag">edited</span>' : ''}${isStarred ? '<i class="fas fa-star starred-indicator"></i>' : ''}</span>
        </div>
    `;

    const actions = document.createElement('div');
    actions.className = 'message-actions';
    actions.innerHTML = `
        ${canEdit ? `<button class="message-action edit" title="Edit"><i class="fas fa-pen"></i></button>` : ''}
        <button class="message-action reaction-trigger" title="React">
            <i class="fas fa-smile"></i>
        </button>
        <button class="message-action star ${isStarred ? 'active' : ''}" title="${isStarred ? 'Unstar' : 'Star'}">
            <i class="fas fa-star"></i>
        </button>
        <button class="message-action delete" title="Delete">
            <i class="fas fa-trash"></i>
        </button>
    `;
    messageEl.appendChild(actions);
    if (canEdit) {
        actions.querySelector('.edit').addEventListener('click', () => beginEditMessage(messageEl));
    }
    actions.querySelector('.reaction-trigger').addEventListener('click', (e) => {
        e.stopPropagation();
        beginReactionPicker(messageEl);
    });
    const starBtn = actions.querySelector('.star');
    starBtn.addEventListener('click', () => {
        const nextState = !starBtn.classList.contains('active');
        toggleStar(messageEl, nextState);
    });
    actions.querySelector('.delete').addEventListener('click', () => deleteSingleMessage(messageEl));
    
    // Add event listeners for audio and image
    const audioBtn = messageEl.querySelector('.audio-play-btn');
    if (audioBtn) {
        audioBtn.addEventListener('click', function() {
            const audioId = this.dataset.audioId;
            const audio = document.getElementById(audioId);
            const icon = this.querySelector('i');
            const progressBar = document.getElementById('progress-' + audioId);
            const durationEl = document.getElementById('duration-' + audioId);
            
            if (audio.paused) {
                // Pause all other audios
                document.querySelectorAll('.audio-message audio').forEach(a => {
                    if (a.id !== audioId) {
                        a.pause();
                        a.currentTime = 0;
                        const btn = document.querySelector(`[data-audio-id="${a.id}"] i`);
                        if (btn) btn.className = 'fas fa-play';
                    }
                });
                
                audio.play();
                icon.className = 'fas fa-pause';
                
                audio.ontimeupdate = () => {
                    const percent = (audio.currentTime / audio.duration) * 100;
                    progressBar.style.width = percent + '%';
                    durationEl.textContent = formatDuration(audio.currentTime);
                };
                
                audio.onended = () => {
                    icon.className = 'fas fa-play';
                    progressBar.style.width = '0%';
                    durationEl.textContent = formatDuration(audio.duration);
                };
            } else {
                audio.pause();
                icon.className = 'fas fa-play';
            }
        });
    }
    
    const imgEl = messageEl.querySelector('.message-image');
    if (imgEl) {
        imgEl.addEventListener('click', function() {
            viewImage(this.dataset.src || this.src);
        });
    }
    
    messageEl.dataset.createdAt = message.created_at;
    messageEl.dataset.isEdited = message.is_edited ? '1' : '0';
    messageEl.dataset.type = message.type;
    elements.messagesContainer.appendChild(messageEl);
    renderReactions(messageEl, message.reactions || []);
}

async function toggleStar(messageElement, shouldStar) {
    const messageId = messageElement.dataset.messageId;
    if (!messageId) return;
    try {
        await api.post(`/api/messages/${messageId}/star`, { star: shouldStar });
        const starBtn = messageElement.querySelector('.message-action.star');
        if (starBtn) {
            starBtn.classList.toggle('active', shouldStar);
            starBtn.title = shouldStar ? 'Unstar' : 'Star';
        }
        let indicator = messageElement.querySelector('.starred-indicator');
        if (shouldStar) {
            if (!indicator) {
                indicator = document.createElement('i');
                indicator.className = 'fas fa-star starred-indicator';
                messageElement.querySelector('.message-meta').appendChild(indicator);
            }
        } else if (indicator) {
            indicator.remove();
        }
    } catch (error) {
        showToast(error.message, true);
    }
}

async function deleteSingleMessage(messageElement) {
    const messageId = messageElement.dataset.messageId;
    if (!messageId) return;
    try {
        await api.post('/api/messages/delete', { messageIds: [messageId] });
        messageElement.remove();
        showToast('Message deleted');
    } catch (error) {
        showToast(error.message, true);
    }
}

function canEditWindow(createdAt) {
    if (!createdAt) return false;
    const created = new Date(createdAt);
    return Date.now() - created.getTime() <= EDIT_WINDOW_MS;
}

function beginEditMessage(messageElement) {
    const messageId = messageElement.dataset.messageId;
    if (!messageId) return;
    hideReactionPicker();
    const textEl = messageElement.querySelector('.message-text');
    if (!textEl) {
        showToast('Only text messages can be edited', true);
        return;
    }
    state.editingMessageId = messageId;
    state.editingOriginalText = textEl.textContent;
    elements.messageInput.value = textEl.textContent;
    if (elements.editBannerText) {
        const preview = textEl.textContent.length > 30 ? textEl.textContent.slice(0, 27) + '…' : textEl.textContent;
        elements.editBannerText.textContent = `Editing: ${preview}`;
    }
    showEditBanner();
    updateSendButton();
    elements.messageInput.focus();
}

function showEditBanner() {
    if (!elements.editBanner) return;
    elements.editBanner.classList.remove('hidden');
    updateSendButton();
}

function cancelEditMode() {
    state.editingMessageId = null;
    state.editingOriginalText = '';
    if (elements.editBanner) {
        elements.editBanner.classList.add('hidden');
    }
    if (elements.editBannerText) {
        elements.editBannerText.textContent = 'Editing message';
    }
    elements.messageInput.value = '';
    updateSendButton();
}

async function submitMessageEdit(newContent) {
    if (!state.editingMessageId) return;
    try {
        const updated = await api.put(`/api/messages/${state.editingMessageId}`, { content: newContent });
        applyEditedMessage(updated);
        showToast('Message edited');
    } catch (error) {
        showToast(error.message, true);
    } finally {
        cancelEditMode();
    }
}

function applyEditedMessage(update) {
    if (!update || !update.id) return;
    const messageEl = document.querySelector(`.message[data-message-id="${update.id}"]`);
    if (!messageEl) return;
    const textEl = messageEl.querySelector('.message-text');
    if (textEl && update.content !== undefined) {
        textEl.textContent = update.content;
    }
    messageEl.dataset.isEdited = '1';
    let editedTag = messageEl.querySelector('.edited-tag');
    if (!editedTag) {
        editedTag = document.createElement('span');
        editedTag.className = 'edited-tag';
        editedTag.textContent = 'edited';
        const meta = messageEl.querySelector('.message-meta');
        if (meta) {
            meta.insertBefore(editedTag, meta.querySelector('.starred-indicator') || null);
        }
    }
    const editBtn = messageEl.querySelector('.message-action.edit');
    if (editBtn) {
        editBtn.remove();
    }
    if (state.editingMessageId === update.id) {
        cancelEditMode();
    }
}

function sendReaction(messageId, emoji) {
    if (!messageId) return;
    api.post(`/api/messages/${messageId}/react`, { emoji })
        .then((res) => {
            updateMessageReactions(res.messageId, res.reactions);
        })
        .catch((error) => showToast(error.message, true));
}

function updateMessageReactions(messageId, reactions) {
    const messageEl = document.querySelector(`.message[data-message-id="${messageId}"]`);
    if (!messageEl) return;
    renderReactions(messageEl, reactions || []);
}

function renderReactions(messageEl, reactions = []) {
    let container = messageEl.querySelector('.message-reactions');
    messageEl.dataset.myReaction = '';
    if (!reactions.length) {
        if (container) container.remove();
        messageEl.dataset.myReaction = '';
        return;
    }
    if (!container) {
        container = document.createElement('div');
        container.className = 'message-reactions';
        messageEl.querySelector('.message-bubble').appendChild(container);
    }
    container.innerHTML = '';
    reactions.forEach(reaction => {
        const chip = document.createElement('button');
        chip.className = 'reaction-chip';
        chip.innerHTML = `<span>${reaction.emoji}</span><span>${reaction.count}</span>`;
        if (reaction.users && reaction.users.includes(state.user.id)) {
            chip.classList.add('active');
            messageEl.dataset.myReaction = reaction.emoji;
        }
        chip.addEventListener('click', (e) => {
            e.stopPropagation();
            sendReaction(messageEl.dataset.messageId, reaction.emoji);
        });
        container.appendChild(chip);
    });
}

function beginReactionPicker(messageElement) {
    if (!messageElement) return;
    if (activeReactionPicker && activeReactionPicker.parentElement === messageElement) {
        hideReactionPicker();
        return;
    }
    hideReactionPicker();
    const picker = document.createElement('div');
    picker.className = 'reaction-picker';
    QUICK_REACTIONS.forEach(emoji => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = emoji;
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            sendReaction(messageElement.dataset.messageId, emoji);
            hideReactionPicker();
        });
        picker.appendChild(btn);
    });
    messageElement.appendChild(picker);
    activeReactionPicker = picker;
}

function hideReactionPicker() {
    if (activeReactionPicker) {
        activeReactionPicker.remove();
        activeReactionPicker = null;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function handleNewMessage(message) {
    if (message.is_starred === undefined) {
        message.is_starred = 0;
    }
    if (!message.reactions) {
        message.reactions = [];
    }
    // If message is for current chat, append it
    if (state.currentChat && message.chat_id === state.currentChat.id) {
        appendMessage(message);
        scrollToBottom();
        
        // Mark as read if from other user
        if (message.sender_id !== state.user.id) {
            state.socket.emit('mark_read', { chatId: state.currentChat.id });
        }
    }
    
    // Update chat list
    updateChatListItem(message);
    
    // Play notification sound for received messages
    if (message.sender_id !== state.user.id && state.settings.sound) {
        playNotificationSound();
    }
    
    // Show browser notification if page is not visible
    if (message.sender_id !== state.user.id && state.settings.notifications) {
        const sender = state.contacts.find(c => c.id === message.sender_id) ||
            state.chats.find(chat => chat.participant_id === message.sender_id) ||
            { name: 'Unknown', avatar: null };
        
        const senderName = sender.nickname || sender.participant_name || sender.name || 'Unknown';
        showMessageNotification(message, senderName);
    }
}

function updateChatListItem(message) {
    const chatItem = document.querySelector(`.chat-item[data-chat-id="${message.chat_id}"]`);
    
    if (chatItem) {
        const messagePreview = chatItem.querySelector('.chat-item-message');
        const timeEl = chatItem.querySelector('.chat-item-time');
        
        // Determine preview text based on message type or content
        let preview = message.content;
        if (message.type === 'image' || (message.content && message.content.startsWith('data:image'))) {
            preview = '📷 Photo';
        } else if (message.type === 'audio' || (message.content && message.content.startsWith('data:audio'))) {
            preview = '🎵 Voice message';
        }
        
        messagePreview.textContent = preview;
        timeEl.textContent = formatTime(message.created_at);
        
        // Move to top of list
        elements.chatList.insertBefore(chatItem, elements.chatList.firstChild);
        
        // Add unread indicator if not current chat
        if (!state.currentChat || state.currentChat.id !== message.chat_id) {
            if (message.sender_id !== state.user.id) {
                chatItem.classList.add('unread');
                let badge = chatItem.querySelector('.chat-item-badge');
                if (badge) {
                    badge.textContent = parseInt(badge.textContent) + 1;
                } else {
                    const previewEl = chatItem.querySelector('.chat-item-preview');
                    badge = document.createElement('span');
                    badge.className = 'chat-item-badge';
                    badge.textContent = '1';
                    previewEl.appendChild(badge);
                }
            }
        }
    } else {
        loadChats();
    }
}

function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

async function sendMessage(content, type = 'text') {
    if (!content || !state.currentChat) return;
    
    if (state.editingMessageId) {
        await submitMessageEdit(content);
        return;
    }
    
    elements.messageInput.value = '';
    updateSendButton();
    
    // Send via socket
    state.socket.emit('send_message', {
        chatId: state.currentChat.id,
        content,
        type
    });
}

function playNotificationSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.1;
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        console.log('Audio not supported');
    }
}

// ==================== Emoji Functions ====================
function loadEmojis(category = 'smileys') {
    elements.emojiList.innerHTML = '';
    const emojiArray = emojis[category] || emojis.smileys;
    
    emojiArray.forEach(emoji => {
        const emojiItem = document.createElement('span');
        emojiItem.className = 'emoji-item';
        emojiItem.textContent = emoji;
        emojiItem.addEventListener('click', () => insertEmoji(emoji));
        elements.emojiList.appendChild(emojiItem);
    });
}

function insertEmoji(emoji) {
    const input = elements.messageInput;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;
    
    input.value = text.substring(0, start) + emoji + text.substring(end);
    input.selectionStart = input.selectionEnd = start + emoji.length;
    input.focus();
    updateSendButton();
}

function filterEmojis(query) {
    if (!query) {
        loadEmojis('smileys');
        return;
    }
    
    elements.emojiList.innerHTML = '';
    const allEmojis = Object.values(emojis).flat();
    
    allEmojis.forEach(emoji => {
        const emojiItem = document.createElement('span');
        emojiItem.className = 'emoji-item';
        emojiItem.textContent = emoji;
        emojiItem.addEventListener('click', () => insertEmoji(emoji));
        elements.emojiList.appendChild(emojiItem);
    });
}

// ==================== Voice Recording Functions ====================
async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        state.mediaRecorder = new MediaRecorder(stream);
        state.audioChunks = [];
        
        state.mediaRecorder.ondataavailable = (e) => {
            state.audioChunks.push(e.data);
        };
        
        state.mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(state.audioChunks, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64Audio = reader.result;
                sendMessage(base64Audio, 'audio');
            };
            reader.readAsDataURL(audioBlob);
            
            // Stop all tracks
            stream.getTracks().forEach(track => track.stop());
        };
        
        state.mediaRecorder.start();
        state.recordingStartTime = Date.now();
        
        // Update recording time
        state.recordingInterval = setInterval(() => {
            const elapsed = (Date.now() - state.recordingStartTime) / 1000;
            elements.recordingTime.textContent = formatDuration(elapsed);
        }, 100);
        
        // Show recording UI
        elements.voiceRecording.classList.remove('hidden');
        document.querySelector('.message-input-area').style.display = 'none';
        
    } catch (error) {
        console.error('Error starting recording:', error);
        showToast('Microphone access denied', true);
    }
}

function stopRecording(send = true) {
    if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
        if (send) {
            state.mediaRecorder.stop();
        } else {
            state.mediaRecorder.stream.getTracks().forEach(track => track.stop());
        }
    }
    
    clearInterval(state.recordingInterval);
    elements.voiceRecording.classList.add('hidden');
    document.querySelector('.message-input-area').style.display = 'flex';
}

// ==================== CALL FUNCTIONS ====================
function resetCallState() {
    if (state.call.timer) {
        clearInterval(state.call.timer);
        state.call.timer = null;
    }
    if (state.call.peerConnection) {
        state.call.peerConnection.ontrack = null;
        state.call.peerConnection.onicecandidate = null;
        state.call.peerConnection.close();
        state.call.peerConnection = null;
    }
    if (state.call.localStream) {
        state.call.localStream.getTracks().forEach(track => track.stop());
        state.call.localStream = null;
    }
    if (state.call.remoteStream) {
        state.call.remoteStream.getTracks().forEach(track => track.stop());
        state.call.remoteStream = null;
    }

    state.call.targetId = null;
    state.call.chatId = null;
    state.call.type = 'audio';
    state.call.isCaller = false;
    state.call.pending = null;
    state.call.ringing = false;

    elements.remoteVideo.srcObject = null;
    elements.localVideo.srcObject = null;
    elements.callVideoToggle.classList.remove('active');
    elements.callMuteBtn.classList.remove('muted');
    elements.callVideoToggle.classList.remove('video-off');
    elements.callMuteBtn.disabled = true;
    elements.callVideoToggle.disabled = true;
}

function showCallOverlay({ name, avatar, status, showAccept = false, showVideo = false }) {
    elements.callName.textContent = name || 'Contact';
    elements.callAvatar.src = avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default';
    elements.callStatusText.textContent = status || 'Calling...';
    elements.callOverlay.classList.remove('hidden');
    elements.callOverlay.classList.toggle('video-mode', showVideo);
    elements.callOverlay.classList.toggle('audio-mode', !showVideo);
    elements.callAcceptBtn.classList.toggle('hidden', !showAccept);
    elements.callVideoToggle.classList.toggle('hidden', !showVideo);
    elements.localVideo.classList.toggle('hidden', !showVideo);
    elements.remoteVideo.classList.toggle('hidden', !showVideo);
    const controlsDisabled = showAccept;
    elements.callMuteBtn.disabled = controlsDisabled;
    elements.callVideoToggle.disabled = controlsDisabled || !showVideo;
}

function updateCallStatus(text) {
    if (elements.callStatusText) {
        elements.callStatusText.textContent = text;
    }
    
    // When call is connected and it's a video call, prepare to hide avatar
    if (text === 'Connected' && state.call.type === 'video') {
        // Check if remote video is playing after a delay
        setTimeout(() => {
            if (elements.remoteVideo && elements.remoteVideo.readyState >= 2) {
                // Video has enough data to play
                elements.callOverlay.classList.add('video-mode');
            }
        }, 3000); // 3 seconds after "Connected"
    }
}

function hideCallOverlay(clear = true) {
    stopRingtone(); // Stop ringtone when hiding overlay
    elements.callOverlay.classList.add('hidden');
    if (clear) {
        resetCallState();
    }
}

async function getLocalStream(callType) {
    const constraints = callType === 'video'
        ? { audio: true, video: { facingMode: 'user' } }
        : { audio: true, video: false };
    if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Media devices not supported');
    }
    return navigator.mediaDevices.getUserMedia(constraints);
}

function createPeerConnection() {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    pc.onicecandidate = (event) => {
        if (event.candidate && state.call.targetId) {
            state.socket.emit('call_ice_candidate', {
                targetId: state.call.targetId,
                candidate: event.candidate
            });
        }
    };
    pc.ontrack = (event) => {
        if (!state.call.remoteStream) {
            state.call.remoteStream = new MediaStream();
            elements.remoteVideo.srcObject = state.call.remoteStream;
            
            // Hide avatar when remote video starts playing
            elements.remoteVideo.addEventListener('playing', () => {
                // Wait a few seconds before hiding avatar (like WhatsApp)
                setTimeout(() => {
                    if (elements.callOverlay && !elements.callOverlay.classList.contains('hidden')) {
                        elements.callOverlay.classList.add('video-mode');
                    }
                }, 2000); // 2 seconds delay
            });
            
            // Show avatar again if video stops
            elements.remoteVideo.addEventListener('pause', () => {
                elements.callOverlay.classList.remove('video-mode');
            });
        }
        state.call.remoteStream.addTrack(event.track);
    };
    return pc;
}

async function initiateCall(callType) {
    if (!state.currentChat) {
        showToast('Select a chat to start a call', true);
        return;
    }
    if (state.call.peerConnection || state.call.pending) {
        showToast('You already have an active call', true);
        return;
    }
    try {
        const stream = await getLocalStream(callType);
        state.call.localStream = stream;
        elements.localVideo.srcObject = stream;
        elements.callMuteBtn.disabled = false;
        elements.callVideoToggle.disabled = callType !== 'video';
    } catch (error) {
        showToast('Unable to access microphone/camera', true);
        return;
    }

    state.call.type = callType;
    state.call.isCaller = true;
    state.call.targetId = state.currentChat.participant_id;
    state.call.chatId = state.currentChat.id;

    showCallOverlay({
        name: state.currentChat.participant_name,
        avatar: state.currentChat.participant_avatar,
        status: 'Calling...',
        showAccept: false,
        showVideo: callType === 'video'
    });

    state.socket.emit('call_request', {
        targetId: state.call.targetId,
        callType: callType,
        chatId: state.call.chatId
    });
}

// Create a reusable audio context (initialized on first user interaction)
let audioContext = null;
let audioContextInitialized = false;
let ringtoneAudio = null;

function initAudioContext() {
    if (!audioContextInitialized) {
        try {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            audioContextInitialized = true;
            
            // Also create HTML5 audio element as fallback
            ringtoneAudio = new Audio();
            ringtoneAudio.loop = false;
            ringtoneAudio.volume = 0.5;
        } catch (e) {
            console.error('Error initializing audio context:', e);
        }
    }
}

// Initialize audio context on any user interaction (multiple times to ensure it works)
document.addEventListener('click', initAudioContext);
document.addEventListener('touchstart', initAudioContext);
document.addEventListener('keydown', initAudioContext);
document.addEventListener('mousedown', initAudioContext);

// Also try to initialize on page load
if (document.readyState === 'complete') {
    initAudioContext();
} else {
    window.addEventListener('load', initAudioContext);
    document.addEventListener('DOMContentLoaded', initAudioContext);
}

// ==================== Browser Notifications ====================
function isPageVisible() {
    return !document.hidden && document.hasFocus();
}

async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support notifications');
        return false;
    }
    
    if (Notification.permission === 'granted') {
        notificationPermission = 'granted';
        return true;
    }
    
    if (Notification.permission !== 'denied') {
        try {
            const permission = await Notification.requestPermission();
            notificationPermission = permission;
            return permission === 'granted';
        } catch (e) {
            console.error('Error requesting notification permission:', e);
            return false;
        }
    }
    
    return false;
}

function showMessageNotification(message, senderName) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }
    
    if (isPageVisible()) {
        return; // Don't show notification if user is actively using the app
    }
    
    // Don't show notification if it's the current chat (user might be viewing it)
    if (state.currentChat && message.chat_id === state.currentChat.id) {
        return;
    }
    
    let messageText = message.content || '';
    if (message.type === 'audio') {
        messageText = '🎵 Voice message';
    } else if (message.type === 'image') {
        messageText = '📷 Photo';
    } else if (messageText.length > 50) {
        messageText = messageText.substring(0, 50) + '...';
    }
    
    const notification = new Notification(`${senderName}`, {
        body: messageText,
        icon: message.sender_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
        badge: '/img/vibelink-logo.svg',
        tag: `message-${message.chat_id}`, // Replace previous notification for same chat
        requireInteraction: false,
        silent: false
    });
    
    notification.onclick = () => {
        window.focus();
        // Switch to the chat if not already there
        if (state.currentChat?.id !== message.chat_id) {
            const chat = state.chats.find(c => c.id === message.chat_id);
            if (chat) {
                selectChat(chat);
            }
        }
        notification.close();
    };
    
    // Auto-close after 5 seconds
    setTimeout(() => notification.close(), 5000);
}

function showCallNotification(callerName, callType, avatar) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }
    
    if (isPageVisible()) {
        return; // Don't show notification if user is actively using the app
    }
    
    const notification = new Notification(`Incoming ${callType} call`, {
        body: `${callerName} is calling you`,
        icon: avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
        badge: '/img/vibelink-logo.svg',
        tag: 'incoming-call',
        requireInteraction: true, // Keep notification until user interacts
        silent: false
    });
    
    notification.onclick = () => {
        window.focus();
        notification.close();
    };
    
    // Don't auto-close call notifications - let user interact
}

function playRingtoneBeep() {
    // Initialize audio context if not already done
    initAudioContext();
    
    if (!audioContext) {
        console.warn('Audio context not available for ringtone');
        return;
    }
    
    try {
        // Resume audio context if suspended (required by some browsers)
        if (audioContext.state === 'suspended') {
            audioContext.resume().then(() => {
                // Retry after resuming
                setTimeout(playRingtoneBeep, 50);
            }).catch(() => {
                console.warn('Could not resume audio context');
            });
            return;
        }
        
        if (audioContext.state === 'closed') {
            console.warn('Audio context is closed');
            return;
        }
        
        const now = audioContext.currentTime;
        
        // Create a pleasant, modern phone ringtone
        // Using a single smooth tone that's not harsh
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Use a smooth sine wave for pleasant sound
        oscillator.type = 'sine';
        
        // Pleasant frequency (around 800Hz - not too high, not too low)
        oscillator.frequency.setValueAtTime(800, now);
        
        // Create a smooth, gentle envelope
        // Quick fade in, sustain, then fade out
        const duration = 0.4; // 400ms per ring
        const fadeIn = 0.05;
        const fadeOut = 0.1;
        
        // Smooth volume envelope
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + fadeIn); // Gentle volume
        gainNode.gain.setValueAtTime(0.2, now + duration - fadeOut);
        gainNode.gain.linearRampToValueAtTime(0, now + duration);
        
        // Start and stop
        oscillator.start(now);
        oscillator.stop(now + duration);
        
    } catch (e) {
        console.error('Error playing ringtone beep:', e);
    }
}

function playRingtone() {
    console.log('Playing ringtone...');
    stopRingtone(); // Stop any existing ringtone
    
    // Play first beep immediately
    playRingtoneBeep();
    
    // Store reference for repeating
    // Pleasant ringtone pattern: ring for 0.4s, pause for 0.6s (1 second cycle)
    state.call.ringtone = {
        interval: setInterval(() => {
            if (state.call.pending) {
                playRingtoneBeep();
            } else {
                stopRingtone();
            }
        }, 1000) // Repeat every 1 second (pleasant, not too frequent)
    };
    
    console.log('Ringtone started, interval:', state.call.ringtone.interval);
}

function stopRingtone() {
    if (state.call.ringtone) {
        if (state.call.ringtone.interval) {
            clearInterval(state.call.ringtone.interval);
        }
        state.call.ringtone = null;
    }
}

function handleIncomingCall(data) {
    const { from, callType = 'audio', chatId } = data || {};
    if (!from) return;

    if (state.call.peerConnection || state.call.pending) {
        state.socket.emit('call_answer', { callerId: from, accepted: false });
        return;
    }

    const contact = state.contacts.find(c => c.id === from) ||
        state.chats.find(chat => chat.participant_id === from) ||
        { name: 'Unknown', avatar: null };

    state.call.pending = { from, callType, chatId };
    
    const callerName = contact.nickname || contact.participant_name || contact.name || 'Unknown';
    const callerAvatar = contact.avatar || contact.participant_avatar;
    
    // Play ringtone
    playRingtone();
    
    // Show browser notification if page is not visible
    if (state.settings.notifications) {
        showCallNotification(callerName, callType, callerAvatar);
    }
    
    showCallOverlay({
        name: callerName,
        avatar: callerAvatar,
        status: `Incoming ${callType} call`,
        showAccept: true,
        showVideo: callType === 'video'
    });
}

async function acceptIncomingCall() {
    const pending = state.call.pending;
    if (!pending) return;

    // Stop ringtone when accepting
    stopRingtone();

    try {
        const stream = await getLocalStream(pending.callType);
        state.call.localStream = stream;
        elements.localVideo.srcObject = stream;
        elements.callMuteBtn.disabled = false;
        elements.callVideoToggle.disabled = pending.callType !== 'video';
    } catch (error) {
        showToast('Unable to access microphone/camera', true);
        state.socket.emit('call_answer', { callerId: pending.from, accepted: false });
        hideCallOverlay();
        return;
    }

    state.call.type = pending.callType;
    state.call.targetId = pending.from;
    state.call.chatId = pending.chatId;
    state.call.isCaller = false;
    state.call.pending = null;

    elements.callAcceptBtn.classList.add('hidden');
    elements.callVideoToggle.classList.toggle('hidden', pending.callType !== 'video');
    updateCallStatus('Connecting...');

    state.socket.emit('call_answer', {
        callerId: state.call.targetId,
        accepted: true,
        chatId: state.call.chatId
    });
}

function declineIncomingCall(reason = 'declined') {
    // Stop ringtone when declining
    stopRingtone();
    
    if (state.call.pending) {
        state.socket.emit('call_answer', {
            callerId: state.call.pending.from,
            accepted: false,
            chatId: state.call.pending.chatId
        });
        state.call.pending = null;
    }
    if (state.call.targetId) {
        state.socket.emit('call_end', {
            targetId: state.call.targetId,
            reason
        });
    }
    hideCallOverlay();
}

async function handleCallAnswered(data) {
    if (!state.call.isCaller) return;
    if (data.from !== state.call.targetId) return;

    if (!data.accepted) {
        showToast('Call declined');
        hideCallOverlay();
        return;
    }

    state.call.peerConnection = createPeerConnection();
    if (state.call.localStream) {
        state.call.localStream.getTracks().forEach(track => {
            state.call.peerConnection.addTrack(track, state.call.localStream);
        });
    }

    updateCallStatus('Connecting...');

    const offer = await state.call.peerConnection.createOffer();
    await state.call.peerConnection.setLocalDescription(offer);
    state.socket.emit('call_sdp', {
        targetId: state.call.targetId,
        description: offer
    });
}

async function handleIncomingSDP(data) {
    const { from, description } = data || {};
    if (!description) return;

    if (!state.call.peerConnection) {
        state.call.peerConnection = createPeerConnection();
        if (state.call.localStream) {
            state.call.localStream.getTracks().forEach(track => {
                state.call.peerConnection.addTrack(track, state.call.localStream);
            });
        }
    }

    const rtcDescription = new RTCSessionDescription(description);
    await state.call.peerConnection.setRemoteDescription(rtcDescription);

    if (description.type === 'offer') {
        const answer = await state.call.peerConnection.createAnswer();
        await state.call.peerConnection.setLocalDescription(answer);
        state.socket.emit('call_sdp', {
            targetId: from,
            description: answer
        });
        updateCallStatus('Connected');
    } else if (description.type === 'answer') {
        updateCallStatus('Connected');
    }
}

function handleIncomingICE(data) {
    const { candidate } = data || {};
    if (!candidate || !state.call.peerConnection) return;
    state.call.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
}

function toggleMute() {
    if (!state.call.localStream) return;
    const audioTrack = state.call.localStream.getAudioTracks()[0];
    if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        elements.callMuteBtn.classList.toggle('muted', !audioTrack.enabled);
    }
}

function toggleVideo() {
    if (!state.call.localStream) return;
    const videoTrack = state.call.localStream.getVideoTracks()[0];
    if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        elements.callVideoToggle.classList.toggle('video-off', !videoTrack.enabled);
    }
}

function endCall(reason = 'ended') {
    stopRingtone(); // Stop ringtone when ending call
    if (state.call.targetId) {
        state.socket.emit('call_end', {
            targetId: state.call.targetId,
            reason
        });
    }
    hideCallOverlay();
    showToast('Call ended');
}
// ==================== Image Functions ====================
function handleImageSelect(file) {
    if (!file || !file.type.startsWith('image/')) {
        showToast('Please select an image file', true);
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById('image-preview').src = e.target.result;
        document.getElementById('image-caption-input').value = '';
        elements.imagePreviewModal.classList.add('show');
    };
    reader.readAsDataURL(file);
}

function sendImage() {
    const imageData = document.getElementById('image-preview').src;
    const caption = document.getElementById('image-caption-input').value.trim();
    
    state.socket.emit('send_message', {
        chatId: state.currentChat.id,
        content: imageData,
        type: 'image',
        caption
    });
    
    elements.imagePreviewModal.classList.remove('show');
}

function viewImage(src) {
    document.getElementById('viewer-image').src = src;
    elements.imageViewer.classList.remove('hidden');
}

// Global function for onclick
window.viewImage = viewImage;
window.playAudio = function(btn, src) {
    const audio = new Audio(src);
    const icon = btn.querySelector('i');
    
    audio.onplay = () => {
        icon.className = 'fas fa-pause';
    };
    
    audio.onended = () => {
        icon.className = 'fas fa-play';
    };
    
    if (icon.classList.contains('fa-play')) {
        audio.play();
    } else {
        audio.pause();
        icon.className = 'fas fa-play';
    }
};

// ==================== Contact Functions ====================
async function loadContacts() {
    try {
        state.contacts = await api.get('/api/contacts');
        renderContacts();
    } catch (error) {
        console.error('Failed to load contacts:', error);
    }
}

function renderContacts() {
    elements.contactsList.innerHTML = '';
    
    if (state.contacts.length === 0) {
        elements.contactsList.innerHTML = `
            <div class="empty-state" style="padding: 20px;">
                <p style="font-size: 14px;">No contacts yet</p>
                <span style="font-size: 12px;">Search by phone number to add contacts</span>
            </div>
        `;
        return;
    }
    
    state.contacts.forEach(contact => {
        const contactItem = document.createElement('div');
        contactItem.className = 'contact-item';
        contactItem.dataset.contactId = contact.id;
        
        contactItem.innerHTML = `
            <img src="${contact.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}" 
                 alt="${contact.name}" class="avatar">
            <div class="contact-info">
                <h4>${contact.nickname || contact.name}</h4>
                <p>${contact.status || 'Vibing on VibeLink'}</p>
            </div>
        `;
        
        contactItem.addEventListener('click', () => startChatWithContact(contact));
        elements.contactsList.appendChild(contactItem);
    });
}

async function searchContact() {
    const phone = elements.searchPhone.value.trim();
    
    if (!phone) {
        showToast('Please enter a phone number', true);
        return;
    }
    
    try {
        const result = await api.get(`/api/contacts/search?phone=${encodeURIComponent(phone)}`);
        
        elements.searchResult.classList.remove('hidden');
        
        if (result.found) {
            elements.searchResult.classList.remove('not-found');
            elements.searchResult.innerHTML = `
                <div class="found-user">
                    <img src="${result.user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}" 
                         alt="${result.user.name}" class="avatar">
                    <div class="found-user-info">
                        <h4>${result.user.name}</h4>
                        <p>${result.user.phone}</p>
                    </div>
                    <button class="add-contact-btn ${result.isContact ? 'added' : ''}" 
                            data-user-id="${result.user.id}"
                            ${result.isContact ? 'disabled' : ''}>
                        ${result.isContact ? 'Added' : 'Add Contact'}
                    </button>
                </div>
            `;
            
            if (!result.isContact) {
                elements.searchResult.querySelector('.add-contact-btn').addEventListener('click', async (e) => {
                    await addContact(result.user.id);
                    e.target.textContent = 'Added';
                    e.target.classList.add('added');
                    e.target.disabled = true;
                });
            }
        } else {
            elements.searchResult.classList.add('not-found');
            elements.searchResult.innerHTML = `
                <i class="fas fa-user-slash"></i>
                <p>${result.message}</p>
            `;
        }
    } catch (error) {
        showToast(error.message, true);
    }
}

async function addContact(userId) {
    try {
        await api.post('/api/contacts/add', { contactId: userId });
        await loadContacts();
        showToast('Contact added successfully!');
    } catch (error) {
        showToast(error.message, true);
    }
}

async function startChatWithContact(contact) {
    try {
        const chat = await api.post('/api/chats', { participantId: contact.id });
        
        elements.newChatModal.classList.remove('show');
        
        state.socket.emit('join_chat', chat.id);
        
        await loadChats();
        
        const fullChat = {
            id: chat.id,
            participant_id: contact.id,
            participant_name: contact.name,
            participant_avatar: contact.avatar,
            participant_phone: contact.phone,
            is_online: contact.is_online,
            last_seen: contact.last_seen
        };
        
        await openChat(fullChat);
    } catch (error) {
        showToast(error.message, true);
    }
}

async function loadBlockedContacts() {
    try {
        const list = await api.get('/api/contacts/blocked');
        state.blockedContactsList = list;
        list.forEach(contact => {
            state.blockedContacts[contact.id] = true;
        });
        renderBlockedContacts(list);
    } catch (error) {
        console.error('Blocked contacts error', error);
    }
}

function renderBlockedContacts(list) {
    const container = document.getElementById('blocked-list');
    if (!container) return;
    container.innerHTML = '';
    if (!list || list.length === 0) {
        container.innerHTML = '<p class="blocked-empty">No blocked contacts</p>';
        return;
    }

    list.forEach(contact => {
        const item = document.createElement('div');
        item.className = 'blocked-item';
        item.innerHTML = `
            <div class="info">
                <img src="${contact.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}" alt="${contact.name}">
                <div>
                    <h5>${contact.name}</h5>
                    <span>${contact.phone}</span>
                </div>
            </div>
            <button data-target="${contact.id}">Unblock</button>
        `;
        item.querySelector('button').addEventListener('click', () => updateBlockStatus(contact.id, false));
        container.appendChild(item);
    });
}

async function updateBlockStatus(targetId, block) {
    if (!targetId) return;
    try {
        const result = await api.post('/api/contacts/block', { targetId, block });
        state.blockedContacts[targetId] = result.blocked;
        setBlockButtonUI(result.blocked);
        await loadBlockedContacts();
        showToast(result.blocked ? 'User blocked' : 'User unblocked');
    } catch (error) {
        showToast(error.message, true);
    }
}

// ==================== Profile Functions ====================
function showProfile() {
    document.getElementById('profile-avatar').src = state.user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default';
    document.getElementById('profile-name').value = state.user.name;
    document.getElementById('profile-status').value = state.user.status || 'Vibing on VibeLink';
    document.getElementById('profile-phone').value = state.user.phone;
    
    elements.profileModal.classList.add('show');
    loadBlockedContacts();
}

function showContactInfo() {
    if (!state.currentChat) return;
    
    document.getElementById('contact-avatar').src = state.currentChat.participant_avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default';
    document.getElementById('contact-name').value = state.currentChat.participant_name;
    document.getElementById('contact-status').value = state.currentChat.participant_status || 'Vibing on VibeLink';
    document.getElementById('contact-phone').value = state.currentChat.participant_phone || '';
    
    elements.contactModal.classList.add('show');
    refreshBlockButton(state.currentChat.participant_id);
}

async function refreshBlockButton(targetId) {
    if (!targetId) return;
    try {
        const result = await api.get(`/api/contacts/block-status/${targetId}`);
        state.blockedContacts[targetId] = result.blocked;
        setBlockButtonUI(result.blocked);
    } catch (error) {
        console.error('Block status error', error);
    }
}

function setBlockButtonUI(isBlocked) {
    const btn = document.getElementById('block-user-btn');
    if (!btn) return;
    const label = btn.querySelector('span');
    if (label) {
        label.textContent = isBlocked ? 'Unblock' : 'Block';
    }
    btn.classList.toggle('danger', !isBlocked);
    btn.classList.toggle('muted', isBlocked);
    btn.dataset.blocked = isBlocked ? 'true' : 'false';
}

async function updateProfile(field, value) {
    try {
        const updates = { [field]: value };
        const updatedUser = await api.put('/api/user/profile', updates);
        state.user = { ...state.user, ...updatedUser };
        saveToStorage('user', JSON.stringify(state.user));
        
        if (field === 'name') {
            elements.userName.textContent = value;
        }
        if (field === 'avatar') {
            elements.userAvatar.src = value;
        }
        
        showToast('Profile updated successfully!');
    } catch (error) {
        showToast(error.message, true);
    }
}

async function handleAvatarUpload(file) {
    if (!file || !file.type.startsWith('image/')) {
        showToast('Please select an image file', true);
        return;
    }
    
    const reader = new FileReader();
    reader.onload = async (e) => {
        const base64 = e.target.result;
        document.getElementById('profile-avatar').src = base64;
        await updateProfile('avatar', base64);
    };
    reader.readAsDataURL(file);
}

// ==================== Update Send Button ====================
function updateSendButton() {
    const hasText = elements.messageInput.value.trim().length > 0;
    
    if (hasText) {
        elements.sendBtn.classList.remove('hidden');
        elements.voiceBtn.classList.add('hidden');
    } else {
        elements.sendBtn.classList.add('hidden');
        elements.voiceBtn.classList.remove('hidden');
    }
}

// ==================== Event Listeners ====================
function setupEventListeners() {
    // Auth forms
    elements.loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const phone = document.getElementById('login-phone').value.trim();
        const password = document.getElementById('login-password').value;
        await login(phone, password);
    });
    
    elements.registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value.trim();
        const phone = document.getElementById('register-phone').value.trim();
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        
        if (password !== confirm) {
            showToast('Passwords do not match', true);
            return;
        }
        
        await register(name, phone, password);
    });
    
    // Toggle auth forms
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        elements.loginForm.classList.remove('active');
        elements.registerForm.classList.add('active');
    });
    
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        elements.registerForm.classList.remove('active');
        elements.loginForm.classList.add('active');
    });
    
    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            const icon = btn.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
            }
        });
    });
    
    // Menu toggle
    document.getElementById('menu-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        elements.mainMenu.classList.toggle('show');
    });
    
    document.getElementById('chat-menu-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        elements.chatDropdown.classList.toggle('show');
    });
    
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.header-actions')) {
            elements.mainMenu.classList.remove('show');
        }
        if (!e.target.closest('.chat-actions')) {
            elements.chatDropdown?.classList.remove('show');
        }
        if (!e.target.closest('.emoji-picker') && !e.target.closest('.emoji-btn')) {
            elements.emojiPicker.classList.add('hidden');
        }
        if (!e.target.closest('.attach-menu') && !e.target.closest('.attach-btn')) {
            elements.attachMenu.classList.add('hidden');
        }
        if (!e.target.closest('.reaction-picker') && !e.target.closest('.reaction-trigger')) {
            hideReactionPicker();
        }
    });
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
    
    // Profile
    document.getElementById('profile-settings').addEventListener('click', (e) => {
        e.preventDefault();
        elements.mainMenu.classList.remove('show');
        showProfile();
    });
    
    document.getElementById('close-profile').addEventListener('click', () => {
        elements.profileModal.classList.remove('show');
    });
    
    // Settings
    document.getElementById('settings-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        elements.mainMenu.classList.remove('show');
        elements.settingsModal.classList.add('show');
    });
    
    document.getElementById('close-settings')?.addEventListener('click', () => {
        elements.settingsModal.classList.remove('show');
    });
    
    // Avatar upload
    document.getElementById('avatar-upload')?.addEventListener('change', (e) => {
        handleAvatarUpload(e.target.files[0]);
    });
    
    // Profile editing
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const field = btn.dataset.field;
            const input = document.getElementById(`profile-${field}`);
            
            if (input.readOnly) {
                input.readOnly = false;
                input.focus();
                btn.innerHTML = '<i class="fas fa-check"></i>';
            } else {
                input.readOnly = true;
                updateProfile(field, input.value.trim());
                btn.innerHTML = '<i class="fas fa-pen"></i>';
            }
        });
    });
    
    // View contact info
    document.getElementById('view-contact-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        elements.chatDropdown.classList.remove('show');
        showContactInfo();
    });
    
    document.getElementById('close-contact')?.addEventListener('click', () => {
        elements.contactModal.classList.remove('show');
    });
    
    // Chat user info click
    document.getElementById('chat-user-info')?.addEventListener('click', showContactInfo);
    
    // New chat modal
    document.getElementById('new-chat-btn').addEventListener('click', () => {
        elements.searchPhone.value = '';
        elements.searchResult.classList.add('hidden');
        elements.newChatModal.classList.add('show');
        loadContacts();
    });
    
    document.getElementById('close-new-chat').addEventListener('click', () => {
        elements.newChatModal.classList.remove('show');
    });
    
    // Search contact
    document.getElementById('search-contact-btn').addEventListener('click', searchContact);
    elements.searchPhone.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            searchContact();
        }
    });
    
    // Search chats
    elements.searchChats.addEventListener('input', (e) => {
        renderChatList(e.target.value);
    });
    
    // Message input
    elements.messageInput.addEventListener('input', () => {
        updateSendButton();
        
        if (state.currentChat) {
            state.socket.emit('typing', { chatId: state.currentChat.id, isTyping: true });
            
            clearTimeout(state.typingTimeout);
            state.typingTimeout = setTimeout(() => {
                state.socket.emit('typing', { chatId: state.currentChat.id, isTyping: false });
            }, 1000);
        }
    });
    
    elements.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const content = elements.messageInput.value.trim();
            if (content) {
                sendMessage(content);
            }
        }
    });
    
    elements.messageInput.addEventListener('focus', () => {
        document.body.classList.add('keyboard-visible');
    });

    elements.messageInput.addEventListener('blur', () => {
        document.body.classList.remove('keyboard-visible');
    });
    
    // Send button
    elements.sendBtn.addEventListener('click', () => {
        const content = elements.messageInput.value.trim();
        if (content) {
            sendMessage(content);
        }
    });
    
    // Emoji picker
    elements.emojiBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        elements.emojiPicker.classList.toggle('hidden');
        elements.attachMenu.classList.add('hidden');
        loadEmojis('smileys');
    });
    
    document.querySelectorAll('.emoji-cat').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.emoji-cat').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadEmojis(btn.dataset.category);
        });
    });
    
    elements.emojiSearch?.addEventListener('input', (e) => {
        filterEmojis(e.target.value);
    });
    
    // Attachment menu
    elements.attachBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        elements.attachMenu.classList.toggle('hidden');
        elements.emojiPicker.classList.add('hidden');
    });
    
    document.getElementById('attach-image')?.addEventListener('click', () => {
        elements.imageInput.click();
        elements.attachMenu.classList.add('hidden');
    });
    
    elements.imageInput?.addEventListener('change', (e) => {
        handleImageSelect(e.target.files[0]);
    });
    
    // Image preview
    document.getElementById('close-image-preview')?.addEventListener('click', () => {
        elements.imagePreviewModal.classList.remove('show');
    });
    
    document.getElementById('send-image-btn')?.addEventListener('click', sendImage);
    
    // Image viewer
    document.getElementById('close-viewer')?.addEventListener('click', () => {
        elements.imageViewer.classList.add('hidden');
    });
    
    elements.imageViewer?.addEventListener('click', (e) => {
        if (e.target === elements.imageViewer) {
            elements.imageViewer.classList.add('hidden');
        }
    });
    
    // Voice recording
    elements.voiceBtn?.addEventListener('click', startRecording);
    elements.cancelRecording?.addEventListener('click', () => stopRecording(false));
    elements.sendRecording?.addEventListener('click', () => stopRecording(true));
    elements.cancelEditBtn?.addEventListener('click', cancelEditMode);

    // Call controls
    document.getElementById('voice-call-btn')?.addEventListener('click', () => initiateCall('audio'));
    document.getElementById('video-call-btn')?.addEventListener('click', () => initiateCall('video'));
    elements.callAcceptBtn?.addEventListener('click', acceptIncomingCall);
    elements.callDeclineBtn?.addEventListener('click', () => declineIncomingCall(state.call.pending ? 'declined' : 'hangup'));
    elements.closeCallOverlay?.addEventListener('click', () => declineIncomingCall('cancelled'));
    elements.callMuteBtn?.addEventListener('click', toggleMute);
    elements.callVideoToggle?.addEventListener('click', toggleVideo);
    document.getElementById('block-user-btn')?.addEventListener('click', () => {
        if (!state.currentChat) {
            showToast('Select a chat first', true);
            return;
        }
        const targetId = state.currentChat.participant_id;
        const nextState = !state.blockedContacts[targetId];
        updateBlockStatus(targetId, nextState);
    });
    
    // Back button (mobile)
    document.getElementById('back-btn').addEventListener('click', () => {
        elements.sidebar.classList.remove('hidden-mobile');
        elements.activeChat.classList.add('hidden');
        elements.chatDefault.classList.remove('hidden');
        state.currentChat = null;
        
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
    });
    
    // User info click (sidebar header)
    document.getElementById('current-user-info').addEventListener('click', () => {
        showProfile();
    });
    
    // Close modals on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });
    
    // Handle window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 900) {
            elements.sidebar.classList.remove('hidden-mobile');
        }
    });
    
    window.addEventListener('beforeunload', () => {
        if (state.call.peerConnection || state.call.pending) {
            declineIncomingCall('disconnected');
        }
    });
    
    // Clear chat
    document.getElementById('clear-chat-btn')?.addEventListener('click', async (e) => {
        e.preventDefault();
        elements.chatDropdown.classList.remove('show');
        if (!state.currentChat) {
            showToast('Select a chat first', true);
            return;
        }
        if (confirm('Are you sure you want to clear this chat?')) {
            try {
                await api.delete(`/api/chats/${state.currentChat.id}/messages`);
                elements.messagesContainer.innerHTML = '';
                showToast('Chat cleared');
            } catch (error) {
                showToast(error.message, true);
            }
        }
    });
    
    // Status event listeners
    console.log('Setting up status event listeners');
    console.log('addStatusBtn:', elements.addStatusBtn);
    console.log('myStatusItem:', elements.myStatusItem);
    console.log('statusCreationModal:', elements.statusCreationModal);
    
    if (elements.statusBtn) {
        elements.statusBtn.addEventListener('click', () => {
            // Quick shortcut to create a new status
            openStatusCreation();
        });
    }
    
    // Add click listener to the plus button
    if (elements.addStatusBtn) {
        console.log('Adding click listener to addStatusBtn');
        elements.addStatusBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            console.log('Add status button clicked');
            openStatusCreation();
        });
    } else {
        console.error('addStatusBtn element not found!');
    }
    
    // Add click listener to the entire my status item
    if (elements.myStatusItem) {
        console.log('Adding click listener to myStatusItem');
        elements.myStatusItem.addEventListener('click', (e) => {
            // Don't prevent if clicking the plus button (it has its own handler)
            if (e.target.closest('#add-status-btn')) {
                return;
            }
            e.stopPropagation();
            console.log('My status item clicked');
            
            // If user has statuses, open viewer, otherwise open creation
            const myStatusGroup = state.status.list.find(sg => sg.user.id === state.user.id);
            if (myStatusGroup && myStatusGroup.statuses.length > 0) {
                openStatusViewer(state.user.id, myStatusGroup);
            } else {
                openStatusCreation();
            }
        });
    } else {
        console.warn('myStatusItem element not found');
    }
    
    if (elements.closeStatusViewer) {
        elements.closeStatusViewer.addEventListener('click', closeStatusViewer);
    }
    
    if (elements.prevStatusBtn) {
        elements.prevStatusBtn.addEventListener('click', prevStatus);
    }
    
    if (elements.nextStatusBtn) {
        elements.nextStatusBtn.addEventListener('click', nextStatus);
    }
    
    if (elements.closeStatusCreation) {
        elements.closeStatusCreation.addEventListener('click', (e) => {
            e.stopPropagation();
            closeStatusCreation();
        });
    }
    
    // Close modal on backdrop click
    if (elements.statusCreationModal) {
        elements.statusCreationModal.addEventListener('click', (e) => {
            if (e.target === elements.statusCreationModal) {
                closeStatusCreation();
            }
        });
    }
    
    // Status type selector
    document.querySelectorAll('.status-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.status-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const type = btn.dataset.type;
            if (type === 'text') {
                elements.statusTextEditor.classList.remove('hidden');
                elements.statusImageEditor.classList.add('hidden');
            } else {
                elements.statusTextEditor.classList.add('hidden');
                elements.statusImageEditor.classList.remove('hidden');
            }
        });
    });
    
    // Status color picker
    if (elements.colorOptions) {
        elements.colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                elements.colorOptions.forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                state.status.selectedColor = option.dataset.color;
                if (elements.statusTextInput) {
                    elements.statusTextInput.style.color = state.status.selectedColor;
                }
            });
        });
    }
    
    // Status background picker
    if (elements.bgOptions) {
        elements.bgOptions.forEach(option => {
            option.addEventListener('click', () => {
                elements.bgOptions.forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                state.status.selectedBg = option.dataset.bg;
                if (elements.statusTextEditor) {
                    elements.statusTextEditor.style.background = state.status.selectedBg;
                }
            });
        });
    }
    
    // Status image input
    if (elements.selectStatusImageBtn) {
        elements.selectStatusImageBtn.addEventListener('click', () => {
            elements.statusImageInput?.click();
        });
    }
    
    if (elements.statusImageInput) {
        elements.statusImageInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                const base64 = await readFileAsBase64(file);
                elements.statusImagePreviewImg.src = base64;
                elements.statusImagePreview.classList.remove('hidden');
            }
        });
    }
    
    if (elements.removeStatusImage) {
        elements.removeStatusImage.addEventListener('click', () => {
            elements.statusImagePreview.classList.add('hidden');
            elements.statusImageInput.value = '';
        });
    }
    
    if (elements.sendStatusBtn) {
        elements.sendStatusBtn.addEventListener('click', sendStatus);
    }
    
    // Status viewers button
    if (elements.statusViewersBtn) {
        elements.statusViewersBtn.addEventListener('click', () => {
            const { statuses, statusIndex } = state.status.currentViewer;
            const status = statuses[statusIndex];
            if (status) {
                // Toggle viewers list inline
                if (elements.statusViewersList && !elements.statusViewersList.classList.contains('hidden')) {
                    closeViewersList();
                } else {
                    showStatusViewers(status.id);
                }
            }
        });
    }
    
    // Close viewers list button
    if (elements.closeViewersList) {
        elements.closeViewersList.addEventListener('click', closeViewersList);
    }
    
    // Status viewer menu button
    if (elements.statusViewerMenuBtn) {
        elements.statusViewerMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (elements.statusViewerMenu) {
                elements.statusViewerMenu.classList.toggle('hidden');
            }
        });
    }
    
    // Delete status button
    if (elements.deleteStatusBtn) {
        elements.deleteStatusBtn.addEventListener('click', async () => {
            const { statuses, statusIndex } = state.status.currentViewer;
            const status = statuses[statusIndex];
            if (status && confirm('Are you sure you want to delete this status?')) {
                await deleteStatus(status.id);
            }
            if (elements.statusViewerMenu) {
                elements.statusViewerMenu.classList.add('hidden');
            }
        });
    }
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (elements.statusViewerMenu && !elements.statusViewerMenu.contains(e.target) && 
            elements.statusViewerMenuBtn && !elements.statusViewerMenuBtn.contains(e.target)) {
            elements.statusViewerMenu.classList.add('hidden');
        }
    });
    
    // Close status viewers modal (for backward compatibility)
    if (elements.closeStatusViewers) {
        elements.closeStatusViewers.addEventListener('click', closeStatusViewers);
    }
    
    // Close viewers modal on backdrop click
    if (elements.statusViewersModal) {
        elements.statusViewersModal.addEventListener('click', (e) => {
            if (e.target === elements.statusViewersModal) {
                closeStatusViewers();
            }
        });
    }
}

// ==================== Initialize App ====================
async function initializeApp() {
    // Update UI with user info
    elements.userAvatar.src = state.user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default';
    elements.userName.textContent = state.user.name;
    elements.userStatus.textContent = 'Online';
    
    // Show chat container
    elements.authContainer.classList.add('hidden');
    elements.chatContainer.classList.remove('hidden');
    
    // Initialize socket
    initializeSocket();
    
    // Load chats
    await loadChats();
    
    // Load status list
    await loadStatusList();
    
    // Load emojis
    loadEmojis('smileys');
}

// ==================== Check Authentication ====================
async function checkAuth() {
    const token = getFromStorage('token');
    const user = getFromStorage('user');
    
    if (token && user) {
        state.token = token;
        
        try {
            // Parse user data from storage
            const savedUser = JSON.parse(user);
            state.user = savedUser;
            
            // Try to validate token with server
            try {
                const currentUser = await api.get('/api/user/me');
                state.user = currentUser;
                // Update storage with latest user data
                saveToStorage('user', JSON.stringify(currentUser));
                await initializeApp();
                
                // Request notification permission after successful login
                if ('Notification' in window && Notification.permission === 'default') {
                    requestNotificationPermission();
                }
            } catch (error) {
                // Token validation failed - might be expired or user doesn't exist (database reset)
                console.warn('Token validation failed:', error.message, 'Status:', error.status);
                
                // Check error status code
                if (error.status === 401 || error.message.includes('Invalid token') || error.message.includes('No token provided')) {
                    // Token is invalid or expired - clear and show login
                    removeFromStorage('token');
                    removeFromStorage('user');
                    state.token = null;
                    state.user = null;
                    showToast('Session expired. Please sign in again.', true);
                } else if (error.status === 404 || error.message.includes('User not found')) {
                    // User doesn't exist (database might have been reset)
                    removeFromStorage('token');
                    removeFromStorage('user');
                    state.token = null;
                    state.user = null;
                    showToast('Account not found. The server database may have been reset. Please sign up again.', true);
                } else {
                    // Network error or server error - try to continue with cached user data
                    console.log('Using cached user data due to network/server error:', error.message);
                    try {
                        await initializeApp();
                        showToast('Connected using cached data. Some features may be limited.', false);
                    } catch (initError) {
                        // Can't initialize - clear auth and show login
                        removeFromStorage('token');
                        removeFromStorage('user');
                        state.token = null;
                        state.user = null;
                        showToast('Unable to connect. Please sign in again.', true);
                    }
                }
            }
        } catch (parseError) {
            // Invalid user data in storage
            console.error('Failed to parse saved user data:', parseError);
            removeFromStorage('token');
            removeFromStorage('user');
            state.token = null;
            state.user = null;
        }
    }
    
    hideLoading();
}

// ==================== Status Functions ====================

// Load status list
async function loadStatusList() {
    try {
        console.log('Loading status list from API...');
        const statusList = await api.get('/api/status/list');
        console.log('API returned status list:', statusList);
        state.status.list = statusList || [];
        console.log('State status list updated, count:', state.status.list.length);
        if (state.status.list.length > 0) {
            console.log('Status list details:', state.status.list.map(sg => ({
                userId: sg.user?.id,
                userName: sg.user?.name,
                statusCount: sg.statuses?.length || 0
            })));
        }
        renderStatusList();
    } catch (error) {
        console.error('Failed to load status list:', error);
        state.status.list = [];
        renderStatusList(); // Still render to show "My Status"
    }
}

// Render status list
function renderStatusList() {
    if (!elements.statusList || !state.user) {
        console.log('Cannot render status list - missing elements or user');
        return;
    }
    
    console.log('Rendering status list, count:', state.status.list.length);
    elements.statusList.innerHTML = '';
    
    // Update my status avatar
    if (elements.myStatusAvatar && state.user) {
        elements.myStatusAvatar.src = state.user.avatar || 'https://via.placeholder.com/56';
    }
    
    // Update "My Status" item to show status count if exists
    const myStatusGroup = state.status.list.find(sg => sg.user && sg.user.id === state.user.id);
    console.log('My status group found:', myStatusGroup);
    
    if (elements.myStatusItem) {
        const statusInfo = elements.myStatusItem.querySelector('.status-info p');
        if (statusInfo) {
            if (myStatusGroup && myStatusGroup.statuses && myStatusGroup.statuses.length > 0) {
                statusInfo.textContent = `${myStatusGroup.statuses.length} ${myStatusGroup.statuses.length === 1 ? 'status' : 'statuses'}`;
                console.log('Updated My Status text to show', myStatusGroup.statuses.length, 'statuses');
            } else {
                statusInfo.textContent = 'Tap to add status update';
                console.log('My Status has no statuses yet');
            }
        }
    }
    
    // Render other users' statuses
    state.status.list.forEach(statusGroup => {
        // Skip own status (it's shown separately in "My Status")
        if (statusGroup.user.id === state.user.id) {
            return;
        }
        
        const statusItem = document.createElement('div');
        statusItem.className = 'status-item';
        if (statusGroup.statuses.some(s => s.viewed_by_me === 0)) {
            statusItem.classList.add('unviewed');
        } else {
            statusItem.classList.add('viewed');
        }
        
        const latestStatus = statusGroup.statuses[0];
        statusItem.innerHTML = `
            <div class="status-avatar-wrapper">
                <img src="${statusGroup.user.avatar || 'https://via.placeholder.com/56'}" alt="${statusGroup.user.name}" class="status-avatar">
            </div>
            <div class="status-info">
                <h4>${statusGroup.user.name}</h4>
                <p>${statusGroup.statuses.length} ${statusGroup.statuses.length === 1 ? 'status' : 'statuses'}</p>
            </div>
        `;
        
        statusItem.addEventListener('click', () => {
            openStatusViewer(statusGroup.user.id, statusGroup);
        });
        
        elements.statusList.appendChild(statusItem);
    });
}

// Open status viewer
function openStatusViewer(userId, statusGroup) {
    state.status.currentViewer.userId = userId;
    state.status.currentViewer.statusIndex = 0;
    state.status.currentViewer.statuses = statusGroup.statuses;
    
    const user = statusGroup.user;
    const status = statusGroup.statuses[0];
    const isOwnStatus = userId === state.user.id;
    
    elements.statusViewerAvatar.src = user.avatar || 'https://via.placeholder.com/40';
    elements.statusViewerName.textContent = user.name;
    elements.statusViewerTime.textContent = formatStatusTime(status.created_at);
    
    renderStatusContent();
    elements.statusViewer.classList.remove('hidden');
    
    // Show appropriate button based on ownership
    if (isOwnStatus) {
        // Show Viewers button for own status
        elements.statusReplyBtn.classList.add('hidden');
        elements.statusViewersBtn.classList.remove('hidden');
        // Show menu button for own status
        if (elements.statusViewerMenuBtn) {
            elements.statusViewerMenuBtn.style.display = 'flex';
        }
        updateViewersButton(status.id);
    } else {
        // Show Reply button for others' status
        elements.statusViewersBtn.classList.add('hidden');
        elements.statusReplyBtn.classList.remove('hidden');
        // Hide menu button for others' status
        if (elements.statusViewerMenuBtn) {
            elements.statusViewerMenuBtn.style.display = 'none';
        }
        // Mark as viewed only if it's not own status
        if (!status.viewed_by_me) {
            api.post(`/api/status/${status.id}/view`);
        }
    }
    
    // Hide viewers list initially
    if (elements.statusViewersList) {
        elements.statusViewersList.classList.add('hidden');
    }
    
    // Auto-play status progression
    startStatusAutoPlay();
}

// Render status content
function renderStatusContent() {
    if (!elements.statusDisplay || !elements.statusProgressBars) return;
    
    const { statuses, statusIndex, userId } = state.status.currentViewer;
    const status = statuses[statusIndex];
    
    if (!status) return;
    
    // Update button visibility based on ownership
    const isOwnStatus = userId === state.user.id;
    if (isOwnStatus) {
        elements.statusReplyBtn.classList.add('hidden');
        elements.statusViewersBtn.classList.remove('hidden');
        // Show menu button for own status
        if (elements.statusViewerMenuBtn) {
            elements.statusViewerMenuBtn.style.display = 'flex';
        }
        updateViewersButton(status.id);
    } else {
        elements.statusViewersBtn.classList.add('hidden');
        elements.statusReplyBtn.classList.remove('hidden');
        // Hide menu button for others' status
        if (elements.statusViewerMenuBtn) {
            elements.statusViewerMenuBtn.style.display = 'none';
        }
    }
    
    // Hide viewers list when changing status
    if (elements.statusViewersList) {
        elements.statusViewersList.classList.add('hidden');
    }
    
    // Clear previous content
    elements.statusDisplay.innerHTML = '';
    elements.statusProgressBars.innerHTML = '';
    
    // Create progress bars
    statuses.forEach((s, index) => {
        const progressBar = document.createElement('div');
        progressBar.className = 'status-progress-bar';
        if (index === statusIndex) {
            progressBar.classList.add('active');
        } else if (index < statusIndex) {
            progressBar.querySelector('.status-progress-bar-fill')?.style.setProperty('width', '100%');
        }
        
        const fill = document.createElement('div');
        fill.className = 'status-progress-bar-fill';
        progressBar.appendChild(fill);
        elements.statusProgressBars.appendChild(progressBar);
    });
    
    // Render status content
    if (status.type === 'text') {
        const textDiv = document.createElement('div');
        textDiv.className = 'status-display-text';
        textDiv.textContent = status.content || '';
        textDiv.style.color = status.text_color || '#FFFFFF';
        if (status.background_color) {
            document.querySelector('.status-viewer-content').style.background = status.background_color;
        }
        elements.statusDisplay.appendChild(textDiv);
    } else if (status.type === 'image') {
        const img = document.createElement('img');
        img.className = 'status-display-image';
        img.src = status.content;
        elements.statusDisplay.appendChild(img);
    }
}

// Start auto-play
function startStatusAutoPlay() {
    stopStatusAutoPlay();
    
    state.status.autoPlayInterval = setTimeout(() => {
        nextStatus();
    }, 5000); // 5 seconds per status
}

// Stop auto-play
function stopStatusAutoPlay() {
    if (state.status.autoPlayInterval) {
        clearTimeout(state.status.autoPlayInterval);
        state.status.autoPlayInterval = null;
    }
}

// Next status
function nextStatus() {
    const { statuses, statusIndex, userId } = state.status.currentViewer;
    if (statusIndex < statuses.length - 1) {
        state.status.currentViewer.statusIndex++;
        renderStatusContent();
        
        const newStatus = statuses[state.status.currentViewer.statusIndex];
        const isOwnStatus = userId === state.user.id;
        
        // Only mark as viewed if it's not own status
        if (!isOwnStatus && !newStatus.viewed_by_me) {
            api.post(`/api/status/${newStatus.id}/view`);
        }
        
        startStatusAutoPlay();
    } else {
        closeStatusViewer();
    }
}

// Previous status
function prevStatus() {
    const { statusIndex } = state.status.currentViewer;
    if (statusIndex > 0) {
        state.status.currentViewer.statusIndex--;
        renderStatusContent();
        startStatusAutoPlay();
    }
}

// Close status viewer
function closeStatusViewer() {
    stopStatusAutoPlay();
    elements.statusViewer.classList.add('hidden');
    state.status.currentViewer = { userId: null, statusIndex: 0, statuses: [] };
}

// Open status creation modal
function openStatusCreation() {
    console.log('Opening status creation modal');
    if (!elements.statusCreationModal) {
        console.error('Status creation modal element not found');
        // Try to find it again
        elements.statusCreationModal = document.getElementById('status-creation-modal');
        if (!elements.statusCreationModal) {
            console.error('Status creation modal still not found after retry');
            showToast('Status modal not found', true);
            return;
        }
    }
    console.log('Modal element found, adding show class');
    elements.statusCreationModal.classList.add('show');
    console.log('Modal classes after adding show:', elements.statusCreationModal.className);
    elements.statusTextInput.value = '';
    elements.statusImagePreview.classList.add('hidden');
    elements.statusTextEditor.classList.remove('hidden');
    elements.statusImageEditor.classList.add('hidden');
    document.querySelectorAll('.status-type-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.type === 'text');
    });
    
    // Set default colors
    if (elements.statusTextInput) {
        elements.statusTextInput.style.color = state.status.selectedColor || '#FFFFFF';
    }
    if (elements.statusTextEditor) {
        elements.statusTextEditor.style.background = state.status.selectedBg || '#667781';
    }
    
    // Activate default color/bg options
    document.querySelector('.color-option[data-color="#FFFFFF"]')?.classList.add('active');
    document.querySelector('.bg-option[data-bg="#667781"]')?.classList.add('active');
}

// Close status creation modal
function closeStatusCreation() {
    console.log('Closing status creation modal');
    if (elements.statusCreationModal) {
        elements.statusCreationModal.classList.remove('show');
    }
}

// Send status
async function sendStatus() {
    const type = document.querySelector('.status-type-btn.active')?.dataset.type || 'text';
    let content = '';
    let background_color = null;
    let text_color = null;
    
    if (type === 'text') {
        content = elements.statusTextInput.value.trim();
        if (!content) {
            showToast('Please enter a status message');
            return;
        }
        background_color = state.status.selectedBg;
        text_color = state.status.selectedColor;
    } else if (type === 'image') {
        const fileInput = elements.statusImageInput;
        if (!fileInput.files || !fileInput.files[0]) {
            showToast('Please select an image');
            return;
        }
        const file = fileInput.files[0];
        content = await readFileAsBase64(file);
    }
    
    try {
        console.log('Sending status...', { type, content: content.substring(0, 50) + '...' });
        const status = await api.post('/api/status', {
            content,
            type,
            background_color,
            text_color
        });
        
        console.log('Status posted successfully:', status);
        closeStatusCreation();
        
        // Wait a bit for the server to process, then reload
        setTimeout(async () => {
            console.log('Reloading status list...');
            await loadStatusList();
            console.log('Status list reloaded:', state.status.list);
            
            // Check if we have statuses now
            const myStatusGroup = state.status.list.find(sg => sg.user && sg.user.id === state.user.id);
            console.log('My status group:', myStatusGroup);
            
            if (myStatusGroup && myStatusGroup.statuses && myStatusGroup.statuses.length > 0) {
                console.log('Opening status viewer with', myStatusGroup.statuses.length, 'statuses');
                openStatusViewer(state.user.id, myStatusGroup);
            }
        }, 500);
        
        showToast('Status posted');
    } catch (error) {
        console.error('Failed to post status:', error);
        showToast(error.message || 'Failed to post status');
    }
}

// Update viewers button text with count
async function updateViewersButton(statusId) {
    try {
        const viewers = await api.get(`/api/status/${statusId}/viewers`);
        const count = viewers.length;
        if (elements.statusViewersText) {
            elements.statusViewersText.textContent = count > 0 ? `Viewers (${count})` : 'Viewers';
        }
    } catch (error) {
        console.error('Failed to fetch viewers:', error);
        if (elements.statusViewersText) {
            elements.statusViewersText.textContent = 'Viewers';
        }
    }
}

// Load and display status viewers (inline above status)
async function showStatusViewers(statusId) {
    try {
        if (!elements.viewersListContent) return;
        
        // Show loading
        elements.viewersListContent.innerHTML = '<div class="loading-viewers">Loading viewers...</div>';
        
        // Show the viewers list inline
        if (elements.statusViewersList) {
            elements.statusViewersList.classList.remove('hidden');
        }
        
        const viewers = await api.get(`/api/status/${statusId}/viewers`);
        
        if (viewers.length === 0) {
            elements.viewersListContent.innerHTML = '<div class="empty-viewers">No viewers yet</div>';
            return;
        }
        
        elements.viewersListContent.innerHTML = '';
        viewers.forEach(viewer => {
            const viewerItem = document.createElement('div');
            viewerItem.className = 'viewer-item';
            viewerItem.innerHTML = `
                <img src="${viewer.avatar || 'https://via.placeholder.com/40'}" alt="${viewer.name}" class="viewer-avatar">
                <div class="viewer-info">
                    <h4>${viewer.name}</h4>
                    <span>${formatStatusTime(viewer.viewed_at)}</span>
                </div>
            `;
            elements.viewersListContent.appendChild(viewerItem);
        });
    } catch (error) {
        console.error('Failed to load viewers:', error);
        if (elements.viewersListContent) {
            elements.viewersListContent.innerHTML = '<div class="error-viewers">Failed to load viewers</div>';
        }
    }
}

// Close viewers list
function closeViewersList() {
    if (elements.statusViewersList) {
        elements.statusViewersList.classList.add('hidden');
    }
}

// Delete status
async function deleteStatus(statusId) {
    try {
        await api.delete(`/api/status/${statusId}`);
        showToast('Status deleted');
        
        // Reload status list
        await loadStatusList();
        
        // Close viewer if we deleted the current status
        const { statuses, statusIndex } = state.status.currentViewer;
        const currentStatus = statuses[statusIndex];
        if (currentStatus && currentStatus.id === statusId) {
            // If there are more statuses, go to next, otherwise close
            if (statuses.length > 1) {
                if (statusIndex === statuses.length - 1) {
                    // Was last status, go to previous
                    prevStatus();
                } else {
                    // Go to next
                    nextStatus();
                }
            } else {
                // No more statuses, close viewer
                closeStatusViewer();
            }
        }
    } catch (error) {
        console.error('Failed to delete status:', error);
        showToast(error.message || 'Failed to delete status');
    }
}

// Close status viewers modal
function closeStatusViewers() {
    if (elements.statusViewersModal) {
        elements.statusViewersModal.classList.remove('show');
    }
}

// Format status time
function formatStatusTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
}

// Read file as base64
function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ==================== Start App ====================
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    checkAuth();
    
    // Request notification permission on app load
    if ('Notification' in window) {
        requestNotificationPermission().then(granted => {
            if (granted) {
                console.log('Notification permission granted');
            } else {
                console.log('Notification permission denied or not available');
            }
        });
    }
});
