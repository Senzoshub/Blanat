# 🚀 Setup Instructions - Run These Commands

## ⚠️ IMPORTANT: Configure Database First!

The migration failed because your `.env.local` has placeholder values. Follow these steps:

---

## 📋 **Step 1: Get Supabase Credentials** (5 minutes)

### 1. Create Supabase Project
1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in:
   - **Name**: morocco-deals (or any name)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to you
4. Wait 2 minutes for project to initialize

### 2. Get Your Credentials

#### A. Get URLs and Keys
Navigate to: **Settings → API**

Copy these values:

```bash
# Project URL
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co

# API Keys
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...  # The "anon" "public" key
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...      # The "service_role" "secret" key
```

#### B. Get Database URL
Navigate to: **Settings → Database → Connection String**

1. Select **"URI"** tab
2. Copy the connection string
3. **Replace `[YOUR-PASSWORD]` with your actual database password**

```bash
DATABASE_URL=postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres
```

⚠️ **Important**: Use the **Transaction mode** or **Session mode** connection string (has `.pooler.` in it)

---

## 📝 **Step 2: Update .env.local**

Open your `.env.local` file and replace these lines:

```bash
# Replace these placeholder values:

DATABASE_URL=postgresql://postgres.abcdefgh:YOUR_ACTUAL_PASSWORD@aws-0-us-east-1.pooler.supabase.com:5432/postgres

NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your_actual_key_here
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your_actual_service_role_key_here
```

**Save the file!**

---

## 🏃 **Step 3: Run Setup Commands**

Now that your database is configured, run these commands **in order**:

### A. Create Database Tables
```bash
npx prisma migrate dev --name init
```

This will:
- ✅ Create all tables (users, deals, votes, comments, categories)
- ✅ Set up indexes
- ✅ Apply constraints
- ✅ Generate Prisma Client

**Expected output**: "Your database is now in sync with your schema."

### B. Seed Initial Data (Categories)
```bash
npm run db:seed
```

This will:
- ✅ Create 10 deal categories (Electronics, Fashion, Home, etc.)
- ✅ Add French & Arabic names

**Expected output**: "✅ Database seeding complete!"

### C. Start Development Server
```bash
npm run dev
```

**Expected output**: 
```
- Local:        http://localhost:3000
- Environments: .env.local
```

---

## 🌐 **Step 4: Open Your App**

Visit these URLs:

- 🇫🇷 **French**: http://localhost:3000/fr
- 🇲🇦 **Arabic**: http://localhost:3000/ar

You should see: "🔥 Morocco Deals - Hot deals platform for Morocco"

---

## 🎯 **Optional: Get Other API Keys Later**

You can add these later when you need them:

### Upstash Redis (for rate limiting)
1. Go to https://console.upstash.com
2. Create a Redis database
3. Copy the **REST URL** (includes auth)
4. Add to `.env.local`: `REDIS_URL=https://xxxxx.upstash.io`

### Cloudflare Turnstile (for bot protection)
1. Go to https://dash.cloudflare.com
2. Navigate to Turnstile
3. Add site (domain: `localhost` for dev)
4. Copy Site Key and Secret Key
5. Add to `.env.local`

### Meilisearch (for search)
```bash
# Run locally with Docker:
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=dev-key \
  getmeili/meilisearch:latest

# Add to .env.local:
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_KEY=dev-key
```

### Resend (for emails)
1. Go to https://resend.com
2. Create API key
3. Add to `.env.local`: `RESEND_API_KEY=re_xxxxx`

---

## ✅ **Verification Checklist**

After setup, verify everything works:

- [ ] Database tables created (`npx prisma studio` to view)
- [ ] 10 categories seeded
- [ ] Dev server runs without errors
- [ ] Can access /fr and /ar routes
- [ ] No TypeScript errors (`npx tsc --noEmit`)

---

## 🚨 **Troubleshooting**

### "Can't reach database server"
- Check your DATABASE_URL is correct
- Make sure you replaced `[YOUR-PASSWORD]` with actual password
- URL should have `.pooler.` in it (connection pooling)
- Try the "Transaction mode" connection string

### "Invalid connection string"
- Special characters in password? URL-encode them
- Example: `p@ssw0rd` → `p%40ssw0rd`
- Use online URL encoder

### "Module not found"
```bash
npm install
npx prisma generate
```

### Migration already exists?
```bash
# Reset and start fresh (⚠️ deletes data):
npx prisma migrate reset
npx prisma migrate dev --name init
```

---

## 💡 **Quick Copy-Paste Template**

Save this to fill in quickly:

```bash
# === REQUIRED FOR BASIC DEVELOPMENT ===
DATABASE_URL=postgresql://postgres.YOUR_PROJECT_ID:YOUR_PASSWORD@aws-0-YOUR_REGION.pooler.supabase.com:5432/postgres
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# === OPTIONAL (add later) ===
REDIS_URL=https://xxxxx.upstash.io
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_KEY=dev-key
RESEND_API_KEY=re_xxxxx
NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4xxxxx
TURNSTILE_SITE_KEY=0x4xxxxx
TURNSTILE_SECRET_KEY=0x4xxxxx
CRON_SECRET=$(openssl rand -base64 32)

# === APP CONFIG (can keep defaults) ===
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=fr
```

---

## 🎓 **Understanding the Commands**

### `npx prisma migrate dev`
- Creates `prisma/migrations/` folder
- Generates SQL files
- Applies changes to database
- Updates Prisma Client

### `npm run db:seed`
- Runs `prisma/seed.ts`
- Adds initial data (categories)
- Safe to run multiple times (uses `upsert`)

### `npm run dev`
- Starts Next.js development server
- Hot reload enabled
- Runs on http://localhost:3000

---

## 📚 **Next Steps After Setup**

1. **View your database**: `npm run db:studio` (opens Prisma Studio)
2. **Read the docs**: See `START_HERE.md` for feature roadmap
3. **Build components**: Start with deal list and card components
4. **Test authentication**: Supabase provides built-in auth UI

---

## 🆘 **Need Help?**

- **Database issues**: See `ENV_SETUP.md` → Database section
- **All env vars**: See `ENV_CHECKLIST.md`
- **Full guide**: See `SETUP.md`
- **Commands**: See `COMMANDS.md`

---

**Once your database is configured, you're minutes away from running your app!** 🚀

