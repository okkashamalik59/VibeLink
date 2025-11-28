# VibeLink - Quick Start Guide

## 🚀 Fastest Way to Deploy & Create APK

### Step 1: Deploy Backend (5 minutes)

**Using Render.com (Easiest):**

1. Go to https://render.com and sign up
2. Click "New +" → "Web Service"
3. Connect GitHub OR use "Public Git repository"
4. Or use "Manual Deploy":
   - Upload your `Book_1/WhatsAppClone` folder as ZIP
5. Configure:
   - **Name:** vibelink-backend
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
6. Add Environment Variable:
   - Key: `JWT_SECRET`
   - Value: (any random string, e.g., `my_secret_key_2024`)
7. Click "Create Web Service"
8. Wait 5-10 minutes
9. **Copy your URL:** `https://vibelink-backend.onrender.com` (or similar)

### Step 2: Update App Configuration (2 minutes)

1. Open `Book_1/WhatsAppClone/public/config.js`
2. Replace with your backend URL:
   ```javascript
   const CONFIG = {
       API_BASE: 'https://vibelink-backend.onrender.com',
       SOCKET_URL: 'https://vibelink-backend.onrender.com'
   };
   ```
3. Save the file

### Step 3: Test Your Deployed Backend

1. Visit your backend URL in browser
2. You should see the VibeLink login page
3. Test registration/login

### Step 4: Create Android APK

**Option A: Using PWA Builder (Easiest - No Android Studio)**

1. Your backend already serves the frontend, so it's accessible at your backend URL
2. Go to: https://www.pwabuilder.com
3. Enter your backend URL: `https://vibelink-backend.onrender.com`
4. Click "Start"
5. Click "Build My PWA"
6. Select "Android"
7. Download APK
8. Install on Android device

**Option B: Using Capacitor (More Control)**

Follow `ANDROID_APK_GUIDE.md` for detailed instructions.

### Step 5: Install APK on Android

1. Transfer APK to your Android phone
2. Open file manager on phone
3. Tap the APK file
4. Allow "Install from Unknown Sources" if prompted
5. Install

---

## 📱 Your App is Now Live!

- **Backend:** Running on cloud (accessible worldwide)
- **Database:** Shared database on cloud server
- **APK:** Can be installed on any Android device
- **Users:** Can register and chat from anywhere

---

## 🔧 Updating Your App

1. Make changes to code
2. Push to GitHub (if using Git) OR re-upload to Render
3. Render will auto-deploy
4. Rebuild APK if needed

---

## 💡 Tips

- **Free tier limitations:** Render free tier sleeps after 15 min inactivity. First request may be slow.
- **Database:** All users share the same database. For production, consider PostgreSQL.
- **HTTPS:** Render provides free HTTPS automatically.
- **Custom Domain:** You can add your own domain in Render settings.

---

## 🆘 Need Help?

- Render Docs: https://render.com/docs
- PWA Builder: https://www.pwabuilder.com
- Capacitor Docs: https://capacitorjs.com/docs

