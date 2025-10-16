# ✅ Environment Variables Checklist

Quick reference for setting up your `.env.local` file.

## 🎯 Required Variables (Minimum to Run)

```bash
# Absolutely required to start the app:
✅ DATABASE_URL                    # Supabase Postgres
✅ NEXT_PUBLIC_SUPABASE_URL        # Supabase project URL
✅ NEXT_PUBLIC_SUPABASE_ANON_KEY   # Supabase public key
```

## 🔧 Full Setup (All Features)

### App Config
```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=fr
```

### Database & Auth
```bash
DATABASE_URL=postgresql://...                    # Get from Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co # Supabase Dashboard
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...            # Supabase Dashboard
SUPABASE_SERVICE_ROLE_KEY=eyJ...                 # Supabase Dashboard (secret!)
```

### Caching & Rate Limiting
```bash
REDIS_URL=https://xxx.upstash.io  # Upstash Console
```

### Search (Optional for MVP)
```bash
MEILISEARCH_HOST=http://localhost:7700  # Docker or Cloud
MEILISEARCH_KEY=dev-key                 # Your master key
```

### Email (Optional for MVP)
```bash
RESEND_API_KEY=re_xxxxx  # Resend Dashboard
```

### Security
```bash
NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4xxx  # Cloudflare Dashboard
TURNSTILE_SITE_KEY=0x4xxx              # Same as above
TURNSTILE_SECRET_KEY=0x4xxx            # Cloudflare Dashboard (secret!)
```

### Cron Jobs
```bash
CRON_SECRET=your-random-string  # Generate: openssl rand -base64 32
```

---

## 🚦 Setup Priority

### Phase 1: Basic Development
```bash
DATABASE_URL=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
**Can now:** View database, test auth flows

### Phase 2: Full Features
```bash
+ REDIS_URL=...
+ MEILISEARCH_HOST=...
+ MEILISEARCH_KEY=...
```
**Can now:** Test rate limiting, search, caching

### Phase 3: Production Ready
```bash
+ RESEND_API_KEY=...
+ TURNSTILE keys...
+ CRON_SECRET=...
```
**Can now:** Send emails, prevent spam, auto-update scores

---

## 🎬 Quick Start Commands

```bash
# 1. Create file
cp .env.example .env.local

# 2. Generate secrets
echo "CRON_SECRET=$(openssl rand -base64 32)" >> .env.local

# 3. Start Meilisearch
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=dev-key \
  getmeili/meilisearch:latest

# 4. Fill in Supabase/Upstash values in .env.local
# Then:

# 5. Setup database
npm run db:push
npm run db:seed

# 6. Run!
npm run dev
```

---

## 📝 Quick Fill Template

Copy this and fill in your values:

```bash
# BASICS
DATABASE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# REDIS
REDIS_URL=

# MEILISEARCH (local)
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_KEY=dev-key

# TURNSTILE
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# OTHER
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=fr
CRON_SECRET=$(openssl rand -base64 32)
```

---

## 🆘 If Something's Missing

| Feature | Won't Work Without | Can Skip For |
|---------|-------------------|--------------|
| **Any page load** | DATABASE_URL, SUPABASE_URL, SUPABASE_ANON_KEY | Never |
| **Rate limiting** | REDIS_URL | Early dev |
| **Search** | MEILISEARCH_HOST, MEILISEARCH_KEY | MVP testing |
| **Email alerts** | RESEND_API_KEY | Most dev work |
| **Bot protection** | TURNSTILE keys | Local dev |
| **Cron jobs** | CRON_SECRET | Local dev |

---

## ✅ Verification

After setup, check:

```bash
# TypeScript compile
npx tsc --noEmit

# Start dev server
npm run dev

# Open browser
open http://localhost:3000/fr
```

Should see: Homepage (even without data)
Should NOT see: Module errors, connection errors

---

**Having issues?** See `ENV_SETUP.md` for detailed explanations! 📚

