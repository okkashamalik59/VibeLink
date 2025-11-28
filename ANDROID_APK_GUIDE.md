# VibeLink - Android APK Creation Guide

## Prerequisites

1. **Deploy Backend First** (Follow DEPLOYMENT_GUIDE.md)
   - Your backend must be deployed to a cloud service (Render, Railway, etc.)
   - Note your backend URL (e.g., `https://vibelink-backend.onrender.com`)

2. **Install Required Software:**
   - Node.js (already installed)
   - Android Studio: https://developer.android.com/studio
   - Java JDK 11 or higher

## Step 1: Update Configuration

1. **Update `public/config.js`:**
   ```javascript
   const CONFIG = {
       API_BASE: 'https://your-backend-url.onrender.com',
       SOCKET_URL: 'https://your-backend-url.onrender.com'
   };
   ```
   Replace `your-backend-url.onrender.com` with your actual deployed backend URL.

## Step 2: Install Capacitor

```bash
cd Book_1/WhatsAppClone
npm install @capacitor/core @capacitor/cli @capacitor/android
```

## Step 3: Initialize Capacitor

```bash
npx cap init
```

When prompted:
- **App name:** VibeLink
- **App ID:** com.vibelink.app
- **Web dir:** public

## Step 4: Update Capacitor Config

Edit `capacitor.config.json`:
- Replace `your-backend-url.onrender.com` with your actual backend URL

## Step 5: Add Android Platform

```bash
npx cap add android
```

## Step 6: Sync Files

```bash
npx cap sync
```

## Step 7: Open in Android Studio

```bash
npx cap open android
```

This will open Android Studio.

## Step 8: Build APK in Android Studio

1. **Wait for Gradle Sync** (first time takes 5-10 minutes)

2. **Generate Signed APK:**
   - Click: `Build` → `Generate Signed Bundle / APK`
   - Select: `APK`
   - Click: `Next`

3. **Create Keystore (First Time Only):**
   - Click: `Create new...`
   - Fill in:
     - Key store path: Choose a location and name (e.g., `vibelink-keystore.jks`)
     - Password: Create a strong password (remember it!)
     - Key alias: `vibelink-key`
     - Key password: Same or different password
     - Validity: 25 years
     - Certificate info: Fill in your details
   - Click: `OK`

4. **Select Keystore:**
   - Select your keystore file
   - Enter passwords
   - Click: `Next`

5. **Build Variants:**
   - Select: `release`
   - Click: `Finish`

6. **Wait for Build:**
   - APK will be created in: `android/app/release/app-release.apk`

## Step 9: Install APK on Android

### Option A: Direct Transfer
1. Copy `app-release.apk` to your Android phone
2. Enable "Install from Unknown Sources" in Android settings
3. Open the APK file on your phone
4. Install

### Option B: Via USB
1. Connect phone via USB
2. Enable USB Debugging
3. Run: `adb install android/app/release/app-release.apk`

## Alternative: Easier Method (PWA Builder)

If Android Studio is too complex:

1. **Deploy your frontend:**
   - Deploy the `public` folder to Netlify, Vercel, or GitHub Pages
   - Or use the same backend (it serves static files)

2. **Use PWA Builder:**
   - Go to: https://www.pwabuilder.com
   - Enter your deployed app URL
   - Click: "Build My PWA"
   - Download Android APK
   - Install on device

## Troubleshooting

### Backend Connection Issues:
- Make sure your backend URL in `config.js` is correct
- Check CORS settings in `server.js`
- Ensure backend is running and accessible

### Build Errors:
- Make sure Android Studio is fully updated
- Check Java JDK version (need 11+)
- Clean project: `Build` → `Clean Project`

### APK Installation Issues:
- Enable "Install from Unknown Sources"
- Check Android version compatibility
- Try building debug APK first: `Build` → `Build Bundle(s) / APK(s)` → `Build APK(s)`

## Updating the App

After making changes:

1. Update code
2. Run: `npx cap sync`
3. Rebuild APK in Android Studio

## Distribution

To share your APK:
- Upload to Google Drive / Dropbox
- Share download link
- Users can install directly from link

