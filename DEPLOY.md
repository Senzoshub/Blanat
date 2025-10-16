# 🚀 Deployment Guide - MaroDeals

Complete guide for deploying MaroDeals to production on Vercel.

---

## 📋 Pre-Deployment Checklist

- [ ] Database ready (Supabase Postgres or other)
- [ ] Supabase project created
- [ ] Storage buckets configured
- [ ] Domain configured (optional)
- [ ] Environment variables ready

---

## 🔧 1. Database Setup (Supabase)

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Choose region closest to your users (e.g., Frankfurt for Morocco)
4. Save credentials:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon/public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY` (for admin operations)

### 1.2 Get Direct Database URL

1. In Supabase Dashboard → Settings → Database
2. Copy **Connection string** (Direct connection)
3. Replace `[YOUR-PASSWORD]` with your database password
4. Format: `postgresql://postgres.xxx:[PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`
5. Save as → `DATABASE_URL`

### 1.3 Run Migrations

```bash
# Set DATABASE_URL in .env.local
echo "DATABASE_URL=postgresql://..." >> .env.local

# Run Prisma migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Seed database (optional)
npm run db:seed
```

---

## 🗄️ 2. Storage Buckets (Supabase Storage)

### 2.1 Create Buckets

In Supabase Dashboard → Storage:

1. **Create bucket: `deal-images`**
   - Name: `deal-images`
   - Public: ✅ Yes
   - File size limit: 5 MB
   - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`

2. **Create bucket: `comment-images`**
   - Name: `comment-images`
   - Public: ✅ Yes
   - File size limit: 2 MB
   - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`

### 2.2 Bucket Policies (Click "Policies" for each bucket)

**Policy for `deal-images`:**

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload deal images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'deal-images');

-- Allow public to view
CREATE POLICY "Public can view deal images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'deal-images');

-- Allow users to delete their own uploads
CREATE POLICY "Users can delete own deal images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'deal-images' AND auth.uid() = owner);
```

**Policy for `comment-images`:**

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload comment images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'comment-images');

-- Allow public to view
CREATE POLICY "Public can view comment images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'comment-images');
```

---

## 🔐 3. Row-Level Security (RLS) Policies

### 3.1 Enable RLS on All Tables

In Supabase Dashboard → Database → Tables:

```sql
-- Enable RLS on all tables
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Deal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Vote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Comment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Merchant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Alert" ENABLE ROW LEVEL SECURITY;
```

### 3.2 Basic RLS Policies (Expand Later)

**⚠️ Note:** Below are **basic policies** for initial deployment. You'll need to refine them based on your security requirements.

```sql
-- Deal: Public can read, authenticated can create
CREATE POLICY "Public can view approved deals"
ON "Deal" FOR SELECT
TO public
USING (status = 'APPROVED');

CREATE POLICY "Authenticated users can create deals"
ON "Deal" FOR INSERT
TO authenticated
WITH CHECK (auth.uid()::text = "authorId");

-- Vote: Authenticated can vote
CREATE POLICY "Authenticated users can vote"
ON "Vote" FOR ALL
TO authenticated
USING (auth.uid()::text = "userId");

-- Comment: Public can read, authenticated can create
CREATE POLICY "Public can view approved comments"
ON "Comment" FOR SELECT
TO public
USING (status = 'OK');

CREATE POLICY "Authenticated users can comment"
ON "Comment" FOR INSERT
TO authenticated
WITH CHECK (auth.uid()::text = "authorId");

-- User: Users can view own profile
CREATE POLICY "Users can view own profile"
ON "User" FOR SELECT
TO authenticated
USING (auth.uid()::text = id);

-- UserProfile: Users can update own profile
CREATE POLICY "Users can update own profile"
ON "UserProfile" FOR ALL
TO authenticated
USING (auth.uid()::text = "userId");

-- Merchant & Category: Public read
CREATE POLICY "Public can view merchants"
ON "Merchant" FOR SELECT
TO public
USING (true);

CREATE POLICY "Public can view categories"
ON "Category" FOR SELECT
TO public
USING (true);
```

**📝 TODO:** After deployment, review and tighten RLS policies based on your exact requirements.

---

## 🌐 4. Vercel Deployment

### 4.1 Connect GitHub Repository

1. Go to [vercel.com](https://vercel.com)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Framework Preset: **Next.js** (auto-detected)
5. Root Directory: `./` (or `morocco-deals` if in subdirectory)

### 4.2 Configure Environment Variables

In Vercel Dashboard → Settings → Environment Variables, add:

#### **Required Variables:**

| Variable | Value | Notes |
|----------|-------|-------|
| `DATABASE_URL` | `postgresql://postgres.xxx:[PASSWORD]@...` | Direct connection string from Supabase |
| `NEXT_PUBLIC_SITE_URL` | `https://marodeals.ma` | Your production domain |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` | From Supabase project settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Supabase service role key (admin) |
| `RESEND_API_KEY` | `re_xxxxxxxxxxxxxxxx` | From [resend.com](https://resend.com) |

#### **Optional Variables (for advanced features):**

| Variable | Value | Notes |
|----------|-------|-------|
| `MEILISEARCH_HOST` | `https://ms-xxx.meilisearch.io` | Meilisearch Cloud or self-hosted |
| `MEILISEARCH_KEY` | `xxx` | Meilisearch admin API key |
| `UPSTASH_REDIS_REST_URL` | `https://xxx.upstash.io` | Upstash Redis (rate limiting) |
| `UPSTASH_REDIS_REST_TOKEN` | `xxx` | Upstash Redis token |
| `TURNSTILE_SITE_KEY` | `0x4AAAAAAA...` | Cloudflare Turnstile site key |
| `TURNSTILE_SECRET_KEY` | `0x4AAAAAAA...` | Cloudflare Turnstile secret key |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `plausible` or `posthog` | Analytics provider |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | `marodeals.ma` | For Plausible analytics |
| `NEXT_PUBLIC_POSTHOG_KEY` | `phc_xxx` | For PostHog analytics |

#### **Development/Preview Variables:**

Set these for **Preview** and **Development** environments:

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` → `1x00000000000000000000AA` (Cloudflare test key)
- `MEILISEARCH_HOST` → Leave empty (optional for dev)

### 4.3 Deploy

1. Click **"Deploy"**
2. Vercel will:
   - Install dependencies (`npm ci`)
   - Run `prisma generate`
   - Build Next.js (`npm run build`)
   - Deploy to edge network

### 4.4 Run Database Migrations (First Deploy)

After first successful deployment:

```bash
# Option 1: From local (with production DATABASE_URL)
DATABASE_URL="postgresql://..." npx prisma migrate deploy

# Option 2: Using Vercel CLI
vercel env pull .env.production
npx prisma migrate deploy
```

### 4.5 Configure Custom Domain (Optional)

1. Vercel Dashboard → Settings → Domains
2. Add your domain: `marodeals.ma`
3. Configure DNS:
   - Type: `A` → Value: `76.76.21.21`
   - Type: `CNAME` → Name: `www` → Value: `cname.vercel-dns.com`
4. SSL auto-configured by Vercel

---

## 📧 5. Email Setup (Resend)

### 5.1 Create Resend Account

1. Go to [resend.com](https://resend.com)
2. Sign up and verify email
3. Create API key → Save as `RESEND_API_KEY`

### 5.2 Configure Domain (Optional)

For custom sender domain (e.g., `noreply@marodeals.ma`):

1. Resend Dashboard → Domains → Add Domain
2. Add DNS records (TXT, CNAME for DKIM)
3. Verify domain

**Default:** Use Resend's `onboarding@resend.dev` for testing.

### 5.3 Email Templates

Email templates are in `lib/email/templates/`. Customize as needed:

- `lib/email/templates/alert-email.tsx`
- `lib/email/templates/welcome-email.tsx` (create if needed)

---

## 🔍 6. Search Setup (Meilisearch - Optional)

### Option A: Meilisearch Cloud (Recommended)

1. Go to [meilisearch.com](https://www.meilisearch.com/cloud)
2. Create project
3. Save:
   - `Host URL` → `MEILISEARCH_HOST`
   - `Admin API Key` → `MEILISEARCH_KEY`

### Option B: Self-Hosted

Deploy Meilisearch on Railway, Fly.io, or DigitalOcean:

```bash
# Example: Railway
railway login
railway init
railway add
railway up

# Set env vars
MEILI_MASTER_KEY=your-secret-key
MEILI_ENV=production
```

### 6.1 Index Deals

After deployment:

```bash
# Run reindex script
curl -X POST https://marodeals.ma/api/search/reindex \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Or manually via Vercel CLI
vercel env pull
npm run search:reindex
```

---

## ⏰ 7. Cron Jobs (Vercel Cron)

### 7.1 Configure Vercel Cron

File: `vercel.json` (already in repo):

```json
{
  "crons": [
    {
      "path": "/api/cron/alerts",
      "schedule": "0 9 * * *"
    }
  ]
}
```

This runs `/api/cron/alerts` daily at 9 AM UTC.

### 7.2 Secure Cron Endpoints

In your cron API route (`app/api/cron/alerts/route.ts`):

```typescript
// Verify Vercel cron secret
const authHeader = request.headers.get('authorization')
if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  return new Response('Unauthorized', { status: 401 })
}
```

Add `CRON_SECRET` to Vercel env vars.

---

## 🔐 8. Security Checklist

- [ ] All environment variables set in Vercel
- [ ] RLS policies enabled on all tables
- [ ] Storage bucket policies configured
- [ ] Cron endpoints secured with `CRON_SECRET`
- [ ] API routes have authentication checks
- [ ] Rate limiting configured (Upstash Redis)
- [ ] Turnstile enabled on forms
- [ ] CORS configured if needed
- [ ] CSP headers configured (optional)

---

## 🧪 9. Post-Deployment Testing

### 9.1 Manual Testing

- [ ] Homepage loads correctly
- [ ] User can sign up / sign in
- [ ] User can submit a deal (with image upload)
- [ ] Voting works
- [ ] Comments work
- [ ] Search works (if Meilisearch configured)
- [ ] Email alerts work (test with real email)
- [ ] Mobile responsive
- [ ] RTL works (switch to `/ar`)

### 9.2 Automated Testing

```bash
# Run E2E tests against production
PLAYWRIGHT_TEST_BASE_URL=https://marodeals.ma npm run test:e2e

# Run Lighthouse audit
npx lighthouse https://marodeals.ma --view
```

---

## 🐛 10. Troubleshooting

### Build Fails

**Error:** `Prisma Client not generated`

```bash
# Fix: Add to package.json scripts
"postinstall": "prisma generate"
```

**Error:** `Environment variable not found`

- Check Vercel Dashboard → Settings → Environment Variables
- Ensure variables are set for **Production** environment
- Redeploy after adding variables

### Database Connection Issues

**Error:** `Can't reach database server`

- Verify `DATABASE_URL` is correct (direct connection, not pooler for migrations)
- Check Supabase firewall rules (allow all IPs or Vercel IPs)
- Use `?pgbouncer=true` for pooled connections in production

### Storage Upload Fails

**Error:** `Failed to upload image`

- Verify buckets exist: `deal-images`, `comment-images`
- Check bucket policies (see section 2.2)
- Verify `SUPABASE_SERVICE_ROLE_KEY` is set

### Search Not Working

- Verify `MEILISEARCH_HOST` and `MEILISEARCH_KEY` are set
- Run reindex script: `npm run search:reindex`
- Check Meilisearch dashboard for index status

---

## 📊 11. Monitoring & Analytics

### 11.1 Vercel Analytics

1. Vercel Dashboard → Analytics
2. Enable **Web Analytics** (free)
3. View traffic, performance, Core Web Vitals

### 11.2 Error Tracking (Optional)

Integrate Sentry:

```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

Add `SENTRY_DSN` to Vercel env vars.

### 11.3 Database Monitoring

1. Supabase Dashboard → Reports
2. Monitor:
   - Database size
   - Active connections
   - Query performance
   - Storage usage

---

## 🚀 12. Continuous Deployment

### 12.1 GitHub Integration (Recommended)

Vercel auto-deploys on:

- **Push to `main`** → Production deploy
- **Push to `develop`** → Preview deploy
- **Pull Request** → Preview deploy

### 12.2 Manual Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to production
vercel --prod

# Deploy preview
vercel
```

---

## 📝 13. Environment Variables Reference

### Complete List

```bash
# Database
DATABASE_URL="postgresql://..."

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Site
NEXT_PUBLIC_SITE_URL="https://marodeals.ma"

# Email
RESEND_API_KEY="re_xxxxxxxxxxxxxxxx"

# Search (Optional)
MEILISEARCH_HOST="https://ms-xxx.meilisearch.io"
MEILISEARCH_KEY="xxx"

# Rate Limiting (Optional)
UPSTASH_REDIS_REST_URL="https://xxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="xxx"

# Captcha (Optional)
NEXT_PUBLIC_TURNSTILE_SITE_KEY="0x4AAAAAAA..."
TURNSTILE_SECRET_KEY="0x4AAAAAAA..."

# Analytics (Optional)
NEXT_PUBLIC_ANALYTICS_PROVIDER="plausible"
NEXT_PUBLIC_PLAUSIBLE_DOMAIN="marodeals.ma"

# Cron
CRON_SECRET="your-random-secret"
```

### Copy Template

Create `.env.production` locally:

```bash
cp .env.example .env.production
# Edit and fill in production values
```

---

## ✅ 14. Final Checklist

### Before Going Live:

- [ ] All env vars configured on Vercel
- [ ] Database migrated and seeded
- [ ] Storage buckets created with policies
- [ ] RLS policies enabled
- [ ] Custom domain configured
- [ ] Email sending works
- [ ] Search indexed (if using Meilisearch)
- [ ] Cron jobs configured
- [ ] Analytics enabled
- [ ] All features tested on production URL
- [ ] Mobile tested
- [ ] Performance tested (Lighthouse > 90)
- [ ] Security reviewed

### Post-Launch:

- [ ] Monitor error logs (Vercel Dashboard)
- [ ] Monitor database usage (Supabase Dashboard)
- [ ] Set up alerts for critical errors
- [ ] Create backup strategy
- [ ] Document runbooks for common issues

---

## 🎉 Deployment Complete!

Your MaroDeals app is now live! 🚀

**Production URL:** https://marodeals.ma

For questions or issues, refer to:
- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Vercel Docs](https://vercel.com/docs)
- [Supabase Docs](https://supabase.com/docs)

---

**Last Updated:** 2025-10-06

