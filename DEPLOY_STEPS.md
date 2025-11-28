# Step-by-Step: Deploy VibeLink to Render.com

## Method 1: Deploy via GitHub (Recommended)

### Step 1: Create GitHub Repository

1. **Go to GitHub:**
   - Visit https://github.com
   - Sign in or create account (free)

2. **Create New Repository:**
   - Click the "+" icon (top right) → "New repository"
   - **Repository name:** `vibelink` (or any name)
   - **Description:** "VibeLink - Real-time messaging app"
   - **Visibility:** Public (or Private if you prefer)
   - **DO NOT** check "Initialize with README"
   - Click "Create repository"

3. **Copy Repository URL:**
   - You'll see a page with instructions
   - Copy the repository URL (e.g., `https://github.com/yourusername/vibelink.git`)

### Step 2: Upload Files to GitHub

**Option A: Using GitHub Desktop (Easiest)**

1. **Download GitHub Desktop:**
   - Go to https://desktop.github.com
   - Download and install

2. **Clone Repository:**
   - Open GitHub Desktop
   - File → Clone Repository
   - Select your repository
   - Choose local path: `C:\Users\OKKASHA\Desktop\Windsurf\Book_1\WhatsAppClone`
   - Click "Clone"

3. **Commit and Push:**
   - GitHub Desktop will show all your files
   - At bottom, type commit message: "Initial commit - VibeLink"
   - Click "Commit to main"
   - Click "Push origin" (top right)

**Option B: Using Git Command Line**

1. **Open PowerShell in your project folder:**
   ```powershell
   cd "C:\Users\OKKASHA\Desktop\Windsurf\Book_1\WhatsAppClone"
   ```

2. **Initialize Git (if not already):**
   ```powershell
   git init
   ```

3. **Add all files:**
   ```powershell
   git add .
   ```

4. **Commit files:**
   ```powershell
   git commit -m "Initial commit - VibeLink"
   ```

5. **Connect to GitHub:**
   ```powershell
   git remote add origin https://github.com/yourusername/vibelink.git
   ```
   (Replace `yourusername/vibelink` with your actual repo)

6. **Push to GitHub:**
   ```powershell
   git branch -M main
   git push -u origin main
   ```

### Step 3: Deploy to Render.com

1. **Go to Render:**
   - Visit https://render.com
   - Sign up (use GitHub account for easier connection)

2. **Create New Web Service:**
   - Click "New +" button (top right)
   - Select "Web Service"

3. **Connect GitHub:**
   - Click "Connect account" if not connected
   - Authorize Render to access GitHub
   - Select your repository: `vibelink`
   - Click "Connect"

4. **Configure Service:**
   - **Name:** `vibelink-backend` (or any name)
   - **Region:** Choose closest to you (e.g., Oregon)
   - **Branch:** `main` (or `master`)
   - **Root Directory:** Leave empty (or `Book_1/WhatsAppClone` if repo is in subfolder)
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** `Free`

5. **Add Environment Variables:**
   - Click "Advanced" → "Add Environment Variable"
   - **Key:** `JWT_SECRET`
   - **Value:** `vibelink_secret_key_2024_secure_random_string`
   - Click "Add"
   - (Optional) Add: `NODE_ENV` = `production`

6. **Deploy:**
   - Click "Create Web Service"
   - Wait 5-10 minutes for deployment
   - You'll see build logs in real-time

7. **Get Your URL:**
   - Once deployed, you'll see: `https://vibelink-backend.onrender.com`
   - Copy this URL!

### Step 4: Update App Configuration

1. **Open `public/config.js`:**
   - In your local project

2. **Update the URL:**
   ```javascript
   const PRODUCTION_BACKEND_URL = 'https://vibelink-backend.onrender.com';
   ```
   (Replace with your actual Render URL)

3. **Commit and Push to GitHub:**
   ```powershell
   git add public/config.js
   git commit -m "Update backend URL"
   git push
   ```

4. **Render will auto-deploy:**
   - Render detects the push
   - Automatically redeploys with new config

---

## Method 2: Direct Upload to Render (No GitHub)

### Step 1: Prepare Files

1. **Create ZIP file:**
   - Go to `C:\Users\OKKASHA\Desktop\Windsurf\Book_1\WhatsAppClone`
   - Select all files (Ctrl+A)
   - Right-click → "Send to" → "Compressed (zipped) folder"
   - Name it: `vibelink.zip`

### Step 2: Deploy to Render

1. **Go to Render:**
   - Visit https://render.com
   - Sign up (free account)

2. **Create New Web Service:**
   - Click "New +" → "Web Service"

3. **Choose Manual Deploy:**
   - Look for "Manual Deploy" or "Upload" option
   - If not available, use GitHub method instead

**Note:** Render prefers GitHub, but you can also:
- Use Render's CLI
- Or use GitHub method (recommended)

---

## Method 3: Using Render CLI (Alternative)

1. **Install Render CLI:**
   ```powershell
   npm install -g render-cli
   ```

2. **Login:**
   ```powershell
   render login
   ```

3. **Deploy:**
   ```powershell
   cd "C:\Users\OKKASHA\Desktop\Windsurf\Book_1\WhatsAppClone"
   render deploy
   ```

---

## After Deployment

### Test Your Backend:

1. Visit your Render URL: `https://vibelink-backend.onrender.com`
2. You should see the VibeLink login page
3. Test registration and login

### Update Config for APK:

1. Open `public/config.js`
2. Set: `PRODUCTION_BACKEND_URL = 'https://vibelink-backend.onrender.com'`
3. Rebuild APK (if using Capacitor)

---

## Troubleshooting

### Build Fails:
- Check build logs in Render dashboard
- Make sure `package.json` has correct start script
- Verify Node.js version (needs 16+)

### App Not Loading:
- Check if backend URL in config.js matches Render URL
- Verify CORS settings in server.js
- Check Render logs for errors

### Database Issues:
- Database file is created automatically on first run
- All users share the same database
- Data persists as long as service is running

---

## Next Steps

After successful deployment:
1. ✅ Test your deployed app
2. ✅ Create Android APK (see ANDROID_APK_GUIDE.md)
3. ✅ Share with users worldwide!

