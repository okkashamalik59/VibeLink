// Configuration file for VibeLink
// Update this with your deployed backend URL

// ============================================
// PRODUCTION CONFIGURATION
// ============================================
// Replace 'YOUR_BACKEND_URL' with your actual deployed backend URL
// Example: 'https://vibelink-backend.onrender.com'
// ============================================

const PRODUCTION_BACKEND_URL = 'YOUR_BACKEND_URL'; // ⬅️ UPDATE THIS!

// For local development
const CONFIG = {
    API_BASE: '',  // Empty = same origin (localhost)
    SOCKET_URL: '' // Empty = same origin
};

// Auto-configure for production
if (PRODUCTION_BACKEND_URL && PRODUCTION_BACKEND_URL !== 'YOUR_BACKEND_URL') {
    // Use production backend
    CONFIG.API_BASE = PRODUCTION_BACKEND_URL;
    CONFIG.SOCKET_URL = PRODUCTION_BACKEND_URL;
} else if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    // Auto-detect if running on deployed server
    const baseUrl = window.location.origin;
    CONFIG.API_BASE = baseUrl;
    CONFIG.SOCKET_URL = baseUrl;
}

