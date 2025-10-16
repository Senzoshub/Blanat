# 🔐 Environment Variables Setup

## 📋 Complete Variable Reference

Your `.env.local` file should contain these variables:

```bash
# App Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=fr

# Database
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/dbname

# Supabase
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE

# Redis
REDIS_URL=YOUR_UPSTASH_REDIS_REST_URL

# Meilisearch
MEILISEARCH_HOST=https://your-meili-host
MEILISEARCH_KEY=YOUR_MEILI_API_KEY

# Email
RESEND_API_KEY=YOUR_RESEND_KEY

# Security
NEXT_PUBLIC_TURNSTILE_SITE_KEY=YOUR_TURNSTILE_SITE
TURNSTILE_SITE_KEY=YOUR_TURNSTILE_SITE
TURNSTILE_SECRET_KEY=YOUR_TURNSTILE_SECRET

# Cron
CRON_SECRET=your-random-secret-string
```

---

## 🔧 Variable Explanations

### **App Configuration**

#### `NEXT_PUBLIC_SITE_URL`
- **Purpose**: Your app's public URL
- **Development**: `http://localhost:3000`
- **Production**: `https://yourdomain.com`
- **Used for**: Absolute URLs in emails, metadata, redirects

#### `NEXT_PUBLIC_DEFAULT_LOCALE`
- **Purpose**: Default language for the app
- **Options**: `fr` or `ar`
- **Default**: `fr`
- **Used for**: Initial locale selection, fallback language

---

### **Database**

#### `DATABASE_URL`
- **Purpose**: PostgreSQL connection string
- **Format**: `postgresql://USER:PASSWORD@HOST:PORT/dbname`
- **Where to get**:
  1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
  2. Select your project
  3. Settings → Database → Connection string → URI
  4. **Important**: Use the "Session mode" connection string
  
**Example**:
```
postgresql://postgres.abcdefgh:your-password@aws-0-us-east-1.pooler.supabase.com:5432/postgres
```

---

### **Supabase**

#### `NEXT_PUBLIC_SUPABASE_URL`
- **Purpose**: Public Supabase project URL
- **Where to get**: Settings → API → Project URL
- **Example**: `https://abcdefgh.supabase.co`
- **Safe to expose**: Yes (public)

#### `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Purpose**: Public anonymous key for client-side auth
- **Where to get**: Settings → API → Project API keys → `anon` `public`
- **Example**: `eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Safe to expose**: Yes (public, restricted by RLS)

#### `SUPABASE_SERVICE_ROLE_KEY`
- **Purpose**: Admin key for server-side operations
- **Where to get**: Settings → API → Project API keys → `service_role` `secret`
- **Example**: `eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **⚠️ NEVER EXPOSE**: Keep secret! Has admin access!

---

### **Redis (Upstash)**

#### `REDIS_URL`
- **Purpose**: Upstash Redis REST API endpoint with embedded auth
- **Where to get**:
  1. Go to [Upstash Console](https://console.upstash.com)
  2. Create a Redis database
  3. Copy the **REST URL** (not the connection string)
- **Format**: `https://your-redis-xxxxx.upstash.io`
- **Note**: This URL includes authentication, no separate token needed

**Screenshot guide**:
- Click on your database
- Scroll to "REST API"
- Copy `UPSTASH_REDIS_REST_URL`

---

### **Meilisearch**

#### `MEILISEARCH_HOST`
- **Purpose**: Meilisearch server endpoint
- **Development**: `http://localhost:7700`
- **Production**: Your Meilisearch Cloud URL
- **Examples**:
  - Local: `http://localhost:7700`
  - Cloud: `https://ms-xxx-1234.fra.meilisearch.io`

#### `MEILISEARCH_KEY`
- **Purpose**: Master key for admin operations
- **Development**: Set when running Docker (e.g., `dev-key`)
- **Production**: Get from Meilisearch Cloud dashboard
- **⚠️ Keep secret**: Has admin access to search index

**Local Docker setup**:
```bash
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=dev-key \
  getmeili/meilisearch:latest
```

---

### **Email (Resend)**

#### `RESEND_API_KEY`
- **Purpose**: API key for sending emails
- **Where to get**:
  1. Go to [Resend Dashboard](https://resend.com/api-keys)
  2. Create API key
  3. Copy the key (starts with `re_`)
- **Example**: `re_123456789_abcdefghijklmnop`
- **⚠️ Keep secret**: Can send emails on your behalf

**Domain setup**:
- Add your domain in Resend
- Verify DNS records (SPF, DKIM, DMARC)
- For dev: Use `onboarding@resend.dev` as sender

---

### **Security (Cloudflare Turnstile)**

#### `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- **Purpose**: Public site key for client-side widget
- **Where to get**:
  1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
  2. Turnstile → Add Site
  3. Enter your domain (use `localhost` for dev)
  4. Copy **Site Key**
- **Example**: `0x4AAAAAAABb...`
- **Safe to expose**: Yes (public)

#### `TURNSTILE_SITE_KEY` (same as above)
- **Purpose**: Duplicate for backward compatibility
- **Value**: Same as `NEXT_PUBLIC_TURNSTILE_SITE_KEY`

#### `TURNSTILE_SECRET_KEY`
- **Purpose**: Secret key for server-side verification
- **Where to get**: Same dashboard, copy **Secret Key**
- **Example**: `0x4AAAAAAABb...`
- **⚠️ Keep secret**: Verifies captcha responses

---

### **Cron Jobs**

#### `CRON_SECRET`
- **Purpose**: Protect cron endpoints from unauthorized access
- **Generate with**: `openssl rand -base64 32`
- **Example**: `k7X9mP4nQ8wV2sT6yU3rE5oL1hG9jF0aD8cB6xZ4`
- **Usage**: Sent as `Authorization: Bearer YOUR_SECRET` header

**Generate command**:
```bash
openssl rand -base64 32
```

---

## 🚀 Quick Setup Guide

### 1️⃣ Create File
```bash
cd morocco-deals
cp .env.example .env.local
```

### 2️⃣ Fill Values

**Supabase** (5 min):
```bash
# Go to: https://supabase.com/dashboard
# Create project → Copy credentials
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...
DATABASE_URL=postgresql://postgres:pass@...
```

**Upstash** (2 min):
```bash
# Go to: https://console.upstash.com
# Create database → Copy REST URL
REDIS_URL=https://xxxxx.upstash.io
```

**Meilisearch** (local):
```bash
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=dev-key \
  getmeili/meilisearch:latest

MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_KEY=dev-key
```

**Resend** (optional for dev):
```bash
# Go to: https://resend.com/api-keys
RESEND_API_KEY=re_xxxxx
```

**Turnstile** (2 min):
```bash
# Go to: https://dash.cloudflare.com/turnstile
NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4xxx
TURNSTILE_SITE_KEY=0x4xxx
TURNSTILE_SECRET_KEY=0x4xxx
```

**Generate Secrets**:
```bash
CRON_SECRET=$(openssl rand -base64 32)
```

### 3️⃣ Verify Setup

```bash
npm run dev
```

Visit http://localhost:3000/fr

---

## 🧪 Testing Variables

### Check if loaded:
```bash
# In your terminal
echo $DATABASE_URL
```

### Programmatic check:
```typescript
// Add to any page temporarily
console.log({
  hasDatabase: !!process.env.DATABASE_URL,
  hasSupabase: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
  hasRedis: !!process.env.REDIS_URL,
})
```

---

## 🔒 Security Best Practices

### ✅ DO:
- Keep `.env.local` in `.gitignore`
- Use different secrets for dev/staging/prod
- Rotate keys regularly
- Store production secrets in Vercel
- Use least-privilege principles

### ❌ DON'T:
- Commit `.env.local` to git
- Share service role keys
- Use production secrets in development
- Expose secrets in client-side code
- Log environment variables

---

## 🚨 Troubleshooting

### "Module not found" errors
```bash
npm install
npx prisma generate
```

### "Invalid connection string"
- Check for special characters in password
- URL-encode special characters
- Use connection pooler URL from Supabase

### "Redis connection failed"
- Ensure you're using the REST URL (not Redis protocol URL)
- Check Upstash dashboard for correct URL
- Verify no firewall blocking

### "Meilisearch timeout"
```bash
# Check if running
docker ps | grep meilisearch

# Restart
docker restart meilisearch
```

### "Cannot find NEXT_PUBLIC_*"
- Restart dev server after adding env vars
- Check variable name spelling
- Ensure no spaces around `=`

---

## 📦 Deployment (Vercel)

### Add to Vercel:
```bash
vercel env add NEXT_PUBLIC_SITE_URL
vercel env add DATABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_URL
# ... add all variables
```

### Or via Vercel Dashboard:
1. Project Settings → Environment Variables
2. Add each variable
3. Select environment (Production/Preview/Development)
4. Save

### Verify deployment:
```bash
vercel env pull .env.local
```

---

## 📋 Checklist

Before running `npm run dev`:

- [ ] `.env.local` created
- [ ] All Supabase credentials added
- [ ] Redis URL added
- [ ] Meilisearch running (Docker)
- [ ] All `NEXT_PUBLIC_*` variables set
- [ ] Cron secret generated
- [ ] No syntax errors in .env.local
- [ ] Dev server restarted after changes

---

## 💡 Tips

1. **Use .env.local.example**: Copy your `.env.local` without secrets for team reference
2. **Document custom values**: Add comments for non-standard values
3. **Check on startup**: App warns about missing required vars
4. **Vercel Preview**: Use different values for preview deployments
5. **Local overrides**: `.env.local` overrides `.env`

---

**All set?** Run `npm run dev` and start building! 🚀

