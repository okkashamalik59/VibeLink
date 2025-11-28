# VibeLink - Deployment & Android APK Guide

This guide will help you:
1. Deploy your backend to a free cloud service (accessible worldwide)
2. Create an Android APK that connects to your deployed backend
3. Install the app on Android devices

## Part 1: Deploy Backend to Cloud (Free Options)

### Option A: Render.com (Recommended - Free Tier Available)

1. **Create Account:**
   - Go to https://render.com
   - Sign up for free account

2. **Create New Web Service:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository OR use "Public Git repository"
   - If you don't have GitHub, you can deploy directly:
     - Click "Manual Deploy"
     - Upload your project folder

3. **Configure Service:**
   - **Name:** vibelink-backend
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

4. **Environment Variables:**
   - Add: `JWT_SECRET` = (generate a random secret key)
   - Add: `NODE_ENV` = `production`

5. **Deploy:**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Your backend will be available at: `https://vibelink-backend.onrender.com`

### Option B: Railway.app (Alternative)

1. Go to https://railway.app
2. Sign up with GitHub
3. Create new project
4. Add new service → GitHub repo
5. Railway auto-detects Node.js
6. Deploy automatically

### Option C: Fly.io (Alternative)

1. Install Fly CLI: `npm install -g flyctl`
2. Run: `fly launch`
3. Follow prompts
4. Deploy: `fly deploy`

---

## Part 2: Update App to Use Deployed Backend

After deployment, you'll get a URL like: `https://your-app.onrender.com`

Update the app configuration:

1. **Create config file** for production:
   - The app.js already uses relative URLs, but we need to set the base URL for production

2. **Update server.js** to handle CORS properly for your domain

---

## Part 3: Create Android APK

### Method 1: Using Capacitor (Recommended)

1. **Install Capacitor:**
   ```bash
   cd Book_1/WhatsAppClone
   npm install @capacitor/core @capacitor/cli @capacitor/android
   ```

2. **Initialize Capacitor:**
   ```bash
   npx cap init
   ```
   - App name: VibeLink
   - App ID: com.vibelink.app
   - Web dir: public

3. **Add Android Platform:**
   ```bash
   npx cap add android
   ```

4. **Update Configuration:**
   - Edit `capacitor.config.json` to point to your deployed backend

5. **Build APK:**
   ```bash
   npx cap sync
   npx cap open android
   ```
   - Android Studio will open
   - Build → Generate Signed Bundle/APK
   - Follow wizard to create APK

### Method 2: Using PWA Builder (Easier, No Android Studio)

1. Go to https://www.pwabuilder.com
2. Enter your deployed app URL
3. Click "Build My PWA"
4. Download Android APK
5. Install on device

---

## Part 4: Update App Code for Production

You need to update the app to use your deployed backend URL instead of localhost.

