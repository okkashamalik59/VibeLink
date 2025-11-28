# GitHub Setup Guide - Step by Step

## Step 1: Create GitHub Account (If you don't have one)

1. Go to https://github.com
2. Click "Sign up"
3. Enter email, password, username
4. Verify email
5. Complete setup

## Step 2: Create New Repository

1. **After logging in:**
   - Click the "+" icon (top right corner)
   - Select "New repository"

2. **Fill in details:**
   - **Repository name:** `vibelink` (or any name you like)
   - **Description:** "VibeLink - Real-time messaging and calling app"
   - **Visibility:** 
     - ✅ Public (recommended - free, anyone can see code)
     - ⬜ Private (only you can see - requires paid plan for some features)
   - **DO NOT check:**
     - ❌ Add a README file
     - ❌ Add .gitignore
     - ❌ Choose a license
   - Click "Create repository"

3. **Copy the repository URL:**
   - You'll see a page with instructions
   - Copy the HTTPS URL (looks like: `https://github.com/yourusername/vibelink.git`)
   - Save this URL - you'll need it!

## Step 3: Install Git (If not installed)

1. **Check if Git is installed:**
   - Open PowerShell
   - Type: `git --version`
   - If you see a version number, Git is installed ✅
   - If error, continue to install

2. **Download Git:**
   - Go to https://git-scm.com/download/win
   - Download Git for Windows
   - Run installer
   - Use default settings
   - Click "Next" through all steps
   - Click "Install"

3. **Verify installation:**
   - Close and reopen PowerShell
   - Type: `git --version`
   - Should show version number

## Step 4: Upload Files to GitHub

### Option A: Using GitHub Desktop (Easiest - Recommended)

1. **Download GitHub Desktop:**
   - Go to https://desktop.github.com
   - Click "Download for Windows"
   - Install the application

2. **Sign in to GitHub Desktop:**
   - Open GitHub Desktop
   - Sign in with your GitHub account
   - Authorize if prompted

3. **Clone Your Repository:**
   - Click "File" → "Clone repository"
   - Select "URL" tab
   - Paste your repository URL: `https://github.com/yourusername/vibelink.git`
   - Choose local path: `C:\Users\OKKASHA\Desktop\Windsurf\Book_1\WhatsAppClone`
   - Click "Clone"

4. **If repository is empty:**
   - GitHub Desktop will show "No local changes"
   - Copy all your project files to: `C:\Users\OKKASHA\Desktop\Windsurf\Book_1\WhatsAppClone`
   - Make sure these files are there:
     - server.js
     - package.json
     - database.js
     - public/ folder
     - All other files

5. **Commit and Push:**
   - GitHub Desktop will show all your files on the left
   - At the bottom, type a commit message: "Initial commit - VibeLink app"
   - Click "Commit to main" button
   - Click "Push origin" button (top right, or "Publish branch" if first time)
   - Wait for upload to complete

6. **Verify on GitHub:**
   - Go to https://github.com/yourusername/vibelink
   - You should see all your files!

### Option B: Using Command Line (PowerShell)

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

4. **Create first commit:**
   ```powershell
   git commit -m "Initial commit - VibeLink app"
   ```

5. **Connect to GitHub:**
   ```powershell
   git remote add origin https://github.com/yourusername/vibelink.git
   ```
   (Replace `yourusername/vibelink` with your actual repository URL)

6. **Rename branch to main:**
   ```powershell
   git branch -M main
   ```

7. **Push to GitHub:**
   ```powershell
   git push -u origin main
   ```

8. **Enter credentials:**
   - Username: Your GitHub username
   - Password: Use a Personal Access Token (not your password)
   - To create token: GitHub → Settings → Developer settings → Personal access tokens → Generate new token
   - Give it "repo" permissions
   - Copy token and use as password

9. **Verify:**
   - Go to https://github.com/yourusername/vibelink
   - You should see all your files!

## Step 5: Connect to Render.com

1. **Go to Render:**
   - Visit https://render.com
   - Sign up (use "Continue with GitHub" for easier setup)

2. **Create New Web Service:**
   - Click "New +" → "Web Service"

3. **Connect Repository:**
   - Click "Connect account" (if GitHub not connected)
   - Authorize Render
   - Select your repository: `vibelink`
   - Click "Connect"

4. **Configure:**
   - **Name:** `vibelink-backend`
   - **Region:** Choose closest (e.g., Oregon)
   - **Branch:** `main`
   - **Root Directory:** Leave empty (unless files are in subfolder)
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** `Free`

5. **Environment Variables:**
   - Click "Advanced"
   - Add Environment Variable:
     - **Key:** `JWT_SECRET`
     - **Value:** `vibelink_secure_secret_key_2024_random_string`
   - Click "Add"

6. **Deploy:**
   - Click "Create Web Service"
   - Watch the build logs
   - Wait 5-10 minutes

7. **Get Your URL:**
   - Once deployed, you'll see: `https://vibelink-backend.onrender.com`
   - Copy this URL!

## Step 6: Update Config and Redeploy

1. **Update `public/config.js`:**
   - Change: `PRODUCTION_BACKEND_URL = 'https://vibelink-backend.onrender.com'`
   - (Use your actual Render URL)

2. **Commit changes:**
   ```powershell
   git add public/config.js
   git commit -m "Update backend URL for production"
   git push
   ```

3. **Render auto-deploys:**
   - Render detects the GitHub push
   - Automatically redeploys with new config

## Done! ✅

Your app is now:
- ✅ On GitHub (version control)
- ✅ Deployed on Render (accessible worldwide)
- ✅ Ready for APK creation

Next: Follow `ANDROID_APK_GUIDE.md` to create the Android APK!

