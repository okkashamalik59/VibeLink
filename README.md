# VibeLink 💬

A premium real-time messaging and calling application with WhatsApp-like features, built with Node.js, Express, Socket.IO, and WebRTC.

![VibeLink](https://img.shields.io/badge/VibeLink-1.0.0-00a884)
![Node.js](https://img.shields.io/badge/Node.js-16+-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

- 💬 **Real-time Messaging** - Instant message delivery with Socket.IO
- 📞 **Audio & Video Calls** - Full WebRTC support with STUN/TURN servers
- 📸 **Status Updates** - Share text and image statuses (24-hour expiration)
- 🎭 **Emoji Reactions** - React to messages with emojis
- ⭐ **Starred Messages** - Save important messages
- 🚫 **Block Users** - Block and unblock contacts
- ✏️ **Edit Messages** - Edit messages within 1 hour
- 🗑️ **Delete Messages** - Delete messages for yourself
- 🧹 **Clear Chat** - Clear chat history (per-user)
- 📷 **Media Sharing** - Share images and files
- 🎤 **Voice Messages** - Record and send audio messages
- 🔔 **Notifications** - Browser notifications for messages and calls
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🔒 **End-to-End Ready** - JWT authentication and secure sessions

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ installed
- npm or yarn

### Installation

1. **Clone or download this repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   - Visit: `http://localhost:3000`
   - Register a new account
   - Start chatting!

## 📦 Deployment

### Deploy to Render.com (Free)

1. **Create GitHub repository** (see `GITHUB_SETUP.md`)
2. **Push your code to GitHub**
3. **Connect to Render:**
   - Go to https://render.com
   - New → Web Service
   - Connect GitHub repository
   - Configure:
     - Build: `npm install`
     - Start: `npm start`
   - Add environment variable: `JWT_SECRET` (any random string)
4. **Deploy!**

See `DEPLOY_STEPS.md` for detailed instructions.

### Create Android APK

1. **Deploy backend first** (see above)
2. **Update `public/config.js`** with your backend URL
3. **Use PWA Builder:**
   - Go to https://www.pwabuilder.com
   - Enter your deployed URL
   - Build Android APK
4. **Or use Capacitor** (see `ANDROID_APK_GUIDE.md`)

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** SQLite (sql.js)
- **Real-time:** Socket.IO
- **Calls:** WebRTC
- **Auth:** JWT (JSON Web Tokens)
- **Frontend:** Vanilla JavaScript, HTML5, CSS3

## 📁 Project Structure

```
WhatsAppClone/
├── server.js          # Main server file
├── database.js        # Database initialization
├── package.json       # Dependencies
├── public/           # Frontend files
│   ├── index.html    # Main HTML
│   ├── css/          # Stylesheets
│   ├── js/           # JavaScript
│   └── img/          # Images
└── whatsapp.db       # SQLite database (auto-created)
```

## 🔧 Configuration

### Update Backend URL

Edit `public/config.js`:
```javascript
const PRODUCTION_BACKEND_URL = 'https://your-backend-url.onrender.com';
```

## 📱 Mobile Support

- Fully responsive design
- Works on iOS and Android browsers
- Can be packaged as APK/IPA
- PWA-ready

## 🔐 Security Features

- Password hashing with bcrypt
- JWT token authentication
- CORS protection
- Input validation
- SQL injection protection

## 📝 API Endpoints

See `DEPLOYMENT_GUIDE.md` for full API documentation.

## 🤝 Contributing

This is a personal project, but suggestions are welcome!

## 📄 License

MIT License - Feel free to use and modify!

## 🙏 Acknowledgments

- Inspired by WhatsApp
- Built with modern web technologies
- Designed for real-world use

---

**Made with ❤️ for seamless communication**
