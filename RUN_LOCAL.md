# 🚀 Morocco Deals - Local Development Quick Start

## Prerequisites

- **Node.js** 18+ ([download](https://nodejs.org))
- **Docker** ([download](https://www.docker.com/products/docker-desktop))
- **PostgreSQL** database (local or [Supabase](https://supabase.com))
- **Supabase Account** (free tier: https://supabase.com)

---

## Quick Start (5 minutes)

### 1. Clone & Install

```bash
cd morocco-deals
npm install
```

### 2. Environment Variables

```bash
# Copy the example environment file
cp .env.example .env.local

# Edit .env.local and update these REQUIRED values:
# - DATABASE_URL (your Postgres connection string)
# - NEXT_PUBLIC_SUPABASE_URL (from Supabase dashboard)
# - NEXT_PUBLIC_SUPABASE_ANON_KEY (from Supabase dashboard)
# - SUPABASE_SERVICE_ROLE_KEY (from Supabase dashboard)
```

**Get Supabase Keys:**
1. Go to https://app.supabase.com
2. Create a new project (or use existing)
3. Go to **Settings → API**
4. Copy **URL**, **anon key**, and **service_role key**

### 3. Start Meilisearch (Search Engine)

```bash
# Start Meilisearch in the background
docker compose -f docker-compose.dev.yml up -d

# Verify it's running
docker ps
# Should show: morocco-deals-meilisearch on port 7700
```

### 4. Health Check

```bash
# Verify all services are configured correctly
npm run doctor
```

**Expected output:**
```
✅ Environment Variables
✅ Database (PostgreSQL)
⚠️  Redis (optional - rate limiting disabled)
⚠️  Meilisearch (search enabled)
✅ Supabase
```

If you see ❌ errors, follow the instructions to fix them.

### 5. Database Setup

```bash
# Run migrations to create tables
npm run db:migrate

# Seed initial data (categories, test users, deals)
npm run db:seed

# Index deals for search
npm run search:reindex
```

### 6. Start Development Server

```bash
npm run dev
```

**Visit:** http://localhost:3000/fr

---

## 🎯 Pages to Visit

| Page | URL | Description |
|------|-----|-------------|
| **Homepage** | http://localhost:3000/fr | Landing page |
| **Hot Deals** | http://localhost:3000/fr/hot | Deals sorted by temperature |
| **New Deals** | http://localhost:3000/fr/new | Latest deals |
| **Search** | http://localhost:3000/fr/search | Search with filters |
| **Submit Deal** | http://localhost:3000/fr/submit | Submit new deal (requires auth) |
| **Sign Up** | http://localhost:3000/fr/signup | Create account |
| **Sign In** | http://localhost:3000/fr/signin | Login |
| **Account** | http://localhost:3000/fr/account | User profile & alerts |
| **Prisma Studio** | `npm run db:studio` | Database GUI |

---

## 🧪 Test User Flow

1. **Sign Up**: http://localhost:3000/fr/signup
   - Create an account with email/password
   - Check email for confirmation (Supabase)

2. **Submit a Deal**: http://localhost:3000/fr/submit
   - Fill in title, URL, price, category
   - Upload images (optional)
   - Submit (bypasses Turnstile in dev mode)

3. **Vote on Deals**: http://localhost:3000/fr/hot
   - Click ⬆️ or ⬇️ to vote
   - Watch temperature update in real-time

4. **Create Alert**: http://localhost:3000/fr/search
   - Search for "iPhone"
   - Click "Create Alert"
   - Choose frequency (Instant/Daily)

---

## 🔧 Common Issues & Fixes

### Issue: Database connection error

**Error:** `Can't reach database server at localhost:5432`

**Fix:**
```bash
# Option 1: Use Supabase (recommended for dev)
# - Sign up at https://supabase.com
# - Create project
# - Copy DATABASE_URL from Settings → Database → Connection string (URI mode)

# Option 2: Local Postgres
docker run --name postgres-dev -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15
# Update DATABASE_URL in .env.local to: postgresql://postgres:postgres@localhost:5432/morocco_deals
```

---

### Issue: Auth redirects to signin

**Error:** Redirecting to `/signin` when accessing protected pages

**Fix:**
1. Verify Supabase keys in `.env.local`
2. Check Supabase email confirmation is enabled (Settings → Auth)
3. For dev, disable email confirmation:
   - Supabase Dashboard → Authentication → Email Auth
   - Uncheck "Enable email confirmations"

---

### Issue: Storage bucket error

**Error:** `Storage bucket not found: deal-images`

**Fix:**
1. Go to Supabase Dashboard → Storage
2. Click "Create bucket"
3. Name: `deal-images`
4. Make it **public**
5. Add policy: Allow INSERT for authenticated users

**Or run this SQL in Supabase SQL Editor:**
```sql
-- Create bucket
insert into storage.buckets (id, name, public)
values ('deal-images', 'deal-images', true);

-- Allow authenticated users to upload
create policy "Authenticated users can upload"
on storage.objects for insert
to authenticated
with check (bucket_id = 'deal-images');
```

---

### Issue: Redis errors

**Error:** `@upstash/redis connection failed`

**Fix:**
Redis is **optional** for local dev. Rate limiting won't work but app runs fine.

To enable:
1. Sign up at https://console.upstash.com
2. Create database
3. Copy REST URL and token to `.env.local`

---

### Issue: Meilisearch not running

**Error:** `Connection refused at localhost:7700`

**Fix:**
```bash
# Check if container is running
docker ps | grep meilisearch

# If not running, start it
docker compose -f docker-compose.dev.yml up -d

# Check logs
docker logs morocco-deals-meilisearch

# Reset if needed
docker compose -f docker-compose.dev.yml down -v
docker compose -f docker-compose.dev.yml up -d
```

---

### Issue: Search returns no results

**Fix:**
```bash
# Reindex all deals
npm run search:reindex

# Verify in Meilisearch
curl http://localhost:7700/indexes/deals/stats -H "Authorization: Bearer masterKey"
```

---

### Issue: Turnstile captcha failing

**Fix:**
The `.env.example` includes **test keys** that always pass:
```
NEXT_PUBLIC_TURNSTILE_SITE_KEY="1x00000000000000000000AA"
TURNSTILE_SECRET_KEY="1x0000000000000000000000000000000AA"
```

These bypass Turnstile in dev. For production, get real keys from Cloudflare.

---

### Issue: Port 3000 already in use

**Fix:**
```bash
# Use a different port
npm run dev -- -p 3001

# Or kill the process using port 3000
lsof -ti:3000 | xargs kill -9
```

---

## 📦 NPM Scripts Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:migrate` | Run database migrations |
| `npm run db:studio` | Open Prisma Studio (database GUI) |
| `npm run db:seed` | Seed database with test data |
| `npm run search:reindex` | Reindex all deals in Meilisearch |
| `npm run doctor` | Health check all services |
| `npm test` | Run tests |

---

## 🐳 Docker Commands

```bash
# Start Meilisearch
docker compose -f docker-compose.dev.yml up -d

# Stop Meilisearch
docker compose -f docker-compose.dev.yml down

# View logs
docker logs morocco-deals-meilisearch -f

# Reset data (delete volume)
docker compose -f docker-compose.dev.yml down -v

# Check status
docker ps
```

---

## 🔍 Debugging Tips

### Check Database

```bash
# Open Prisma Studio
npm run db:studio

# Or connect with psql
psql $DATABASE_URL
```

### Check Meilisearch

```bash
# Health check
curl http://localhost:7700/health

# Index stats
curl http://localhost:7700/indexes/deals/stats \
  -H "Authorization: Bearer masterKey"

# Search test
curl -X POST http://localhost:7700/indexes/deals/search \
  -H "Authorization: Bearer masterKey" \
  -H "Content-Type: application/json" \
  -d '{"q": "iPhone"}'
```

### Check Logs

```bash
# Next.js logs (in terminal running npm run dev)

# Meilisearch logs
docker logs morocco-deals-meilisearch

# Supabase logs (in Supabase dashboard)
```

---

## 🌍 Localization

The app supports **French** (default) and **Arabic** (RTL).

- French: http://localhost:3000/fr
- Arabic: http://localhost:3000/ar

---

## 🚨 Reset Everything

If things get messed up, reset:

```bash
# Stop all services
docker compose -f docker-compose.dev.yml down -v

# Reset database
npm run db:migrate -- --force

# Reseed
npm run db:seed

# Reindex
npm run search:reindex

# Start fresh
docker compose -f docker-compose.dev.yml up -d
npm run dev
```

---

## ✅ Development Checklist

Before starting development:

- [ ] `.env.local` created with required keys
- [ ] Supabase project created
- [ ] Database accessible (Supabase or local Postgres)
- [ ] Meilisearch running (`docker ps`)
- [ ] `npm run doctor` passes
- [ ] Database migrated (`npm run db:migrate`)
- [ ] Data seeded (`npm run db:seed`)
- [ ] Search indexed (`npm run search:reindex`)
- [ ] Dev server running (`npm run dev`)
- [ ] Can access http://localhost:3000/fr

---

## 📚 Additional Resources

- **Full Documentation**: See `README.md`
- **Feature Guides**:
  - `SUBMIT_FEATURE.md` - Deal submission
  - `VOTING_FEATURE.md` - Voting system
  - `AUTH_FEATURE.md` - Authentication
  - `MEILISEARCH_FEATURE.md` - Search
  - `ALERTS_FEATURE.md` - Email alerts

- **Quick References**:
  - `VOTING_QUICKSTART.md`
  - `MEILISEARCH_QUICKSTART.md`
  - `ALERTS_QUICKSTART.md`

---

## 🆘 Still Having Issues?

1. Run `npm run doctor` and follow the instructions
2. Check the common issues section above
3. Review Supabase dashboard for auth/storage errors
4. Check Docker logs: `docker logs morocco-deals-meilisearch`
5. Verify `.env.local` has all required keys
6. Try resetting everything (see "Reset Everything" section)

---

**🎉 Happy Coding!**

You're now ready to develop Morocco Deals locally. The app should be running at http://localhost:3000/fr with all features enabled!

