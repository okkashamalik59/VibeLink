# 🔧 Database Persistence Fix for Render.com

## ⚠️ Problem

On Render.com's **free tier**, your SQLite database file (`whatsapp.db`) is stored on an **ephemeral filesystem**. This means:

- When your server **spins down** (after ~15 minutes of inactivity), the database is **lost**
- When the server restarts, you get a **fresh empty database**
- Users who registered before the spin-down will **not exist** in the new database
- Authentication tokens become **invalid** because the user no longer exists

### Why This Happens

Render.com's free tier uses **ephemeral disk storage** - data is not persisted between deployments or server restarts. This is by design to keep the free tier free.

## ✅ Solutions

### Option 1: Use Render's PostgreSQL (Recommended - FREE)

Render.com offers a **free PostgreSQL database** that persists data! Here's how to set it up:

#### Step 1: Create PostgreSQL Database on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"PostgreSQL"**
3. Fill in:
   - **Name**: `vibelink-db`
   - **Database**: `vibelink`
   - **User**: `vibelink_user`
   - **Region**: Choose closest to your server
   - **Plan**: **Free**
4. Click **"Create Database"**
5. Wait for it to provision (~2 minutes)

#### Step 2: Get Connection String

1. Once created, click on your database
2. Go to **"Connections"** tab
3. Copy the **"Internal Database URL"** (looks like: `postgresql://user:pass@host:port/dbname`)
4. Also copy the **"External Database URL"** if you need to access from outside

#### Step 3: Update Your Server Code

**Install PostgreSQL package:**
```bash
npm install pg
```

**Update `database.js`** to use PostgreSQL instead of SQLite:

```javascript
const { Pool } = require('pg');

// Get connection string from environment variable
const connectionString = process.env.DATABASE_URL || 'postgresql://user:pass@host:port/dbname';

const pool = new Pool({
    connectionString: connectionString,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test connection
pool.on('connect', () => {
    console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ PostgreSQL connection error:', err);
});

// Convert SQLite queries to PostgreSQL syntax
// Example: Replace '?' with '$1', '$2', etc.
```

#### Step 4: Add Environment Variable

1. Go to your Render **Web Service** dashboard
2. Go to **"Environment"** tab
3. Click **"Add Environment Variable"**
4. Add:
   - **Key**: `DATABASE_URL`
   - **Value**: (paste the Internal Database URL from Step 2)
5. Click **"Save Changes"**

Render will automatically redeploy your service with the new environment variable.

#### Step 5: Update SQL Syntax

PostgreSQL uses slightly different syntax than SQLite:

- **Auto-increment**: Use `SERIAL` instead of `INTEGER PRIMARY KEY AUTOINCREMENT`
- **Datetime**: Use `TIMESTAMP` instead of `DATETIME`
- **BLOB**: Use `BYTEA` instead of `BLOB`
- **Placeholders**: Use `$1, $2, $3` instead of `?`

### Option 2: Use External Database Service (Free Options)

#### Supabase (Free PostgreSQL)
1. Sign up at [supabase.com](https://supabase.com)
2. Create a new project
3. Get connection string from Settings → Database
4. Follow Step 3-5 above

#### ElephantSQL (Free PostgreSQL)
1. Sign up at [elephantsql.com](https://www.elephantsql.com)
2. Create a free instance
3. Get connection string from instance details
4. Follow Step 3-5 above

### Option 3: Upgrade Render Plan

Render's **Starter Plan** ($7/month) includes **persistent disk storage**, so SQLite will work as-is. But PostgreSQL (free) is still better for production!

## 🔄 Current Workaround

Until you migrate to PostgreSQL, your app will:

1. ✅ **Save authentication in browser** (localStorage) - this still works!
2. ✅ **Attempt to validate token** on page load
3. ⚠️ **Show clear error** if database was reset
4. ✅ **Allow user to re-register** with same credentials

**User Experience:**
- Users stay logged in as long as the server doesn't restart
- If server restarts, users see: *"Account not found. The server database may have been reset. Please sign up again."*
- They can immediately sign up again with the same phone number

## 📝 Testing

After implementing PostgreSQL:

1. **Sign up a test user**
2. **Wait 20+ minutes** (server will spin down)
3. **Visit your site again** (server will spin up)
4. **Try to log in** - should still work! ✅

## 🚀 Quick Start: Migrate to PostgreSQL

1. Create PostgreSQL database on Render
2. Install `pg` package: `npm install pg`
3. Update `database.js` (or create new `database-pg.js`)
4. Add `DATABASE_URL` environment variable
5. Redeploy

**Need help?** Check the code examples above or ask for assistance!

---

## 📚 Additional Resources

- [Render PostgreSQL Docs](https://render.com/docs/databases)
- [Node.js PostgreSQL Tutorial](https://node-postgres.com/)
- [SQLite to PostgreSQL Migration Guide](https://www.postgresql.org/docs/current/sql-syntax-migration.html)

