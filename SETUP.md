# 🚀 Quick Setup Guide

## ⚡ Fast Track Setup (5 minutes)

### 1. Configure Environment Variables

```bash
cp .env.example .env.local
```

**Required Services:**

| Service | Sign Up | What to Get |
|---------|---------|-------------|
| [Supabase](https://supabase.com) | Free tier available | Project URL, Anon Key, Service Role Key, Database URL |
| [Upstash](https://upstash.com) | Free tier available | Redis REST URL & Token |
| [Resend](https://resend.com) | Free 3k emails/month | API Key (verify domain) |
| [Cloudflare Turnstile](https://cloudflare.com) | Free unlimited | Site Key & Secret Key |

**Optional:**
- **Meilisearch**: Run locally with Docker (see below) or use [Meilisearch Cloud](https://meilisearch.com/cloud)

### 2. Start Meilisearch (Local)

```bash
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=your-master-key-here \
  --name meilisearch \
  getmeili/meilisearch:latest
```

### 3. Initialize Database

```bash
npm run db:push
```

### 4. Start Development Server

```bash
npm run dev
```

Visit:
- 🇫🇷 French: http://localhost:3000/fr
- 🇲🇦 Arabic: http://localhost:3000/ar

---

## 📝 Detailed Setup Steps

### Supabase Configuration

1. **Create Project**: Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. **Get Credentials**:
   - Settings → API → URL & anon key
   - Settings → API → service_role key (keep secret!)
   - Settings → Database → Connection string (Pooler)

3. **Enable Auth Providers** (Optional):
   - Settings → Authentication → Providers
   - Enable Email, Google, etc.

4. **Update `.env.local`**:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
DATABASE_URL=postgresql://postgres:[password]@db.xxxxx.supabase.co:5432/postgres
DIRECT_URL=postgresql://postgres:[password]@db.xxxxx.supabase.co:5432/postgres
```

### Upstash Redis

1. **Create Database**: [console.upstash.com](https://console.upstash.com)
2. **Copy Credentials**: REST API → URL & Token
3. **Update `.env.local`**:
```env
UPSTASH_REDIS_REST_URL=https://xxxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=AXxxxx...
```

### Resend Email

1. **Sign Up**: [resend.com](https://resend.com/signup)
2. **Add Domain**: Domains → Add Domain
3. **Verify DNS**: Add DNS records to your domain
4. **Get API Key**: API Keys → Create
5. **Update `.env.local`**:
```env
RESEND_API_KEY=re_xxxxx
```

**Note**: For development, you can use `onboarding@resend.dev` as the sender.

### Cloudflare Turnstile

1. **Go to Dashboard**: [dash.cloudflare.com/turnstile](https://dash.cloudflare.com/turnstile)
2. **Add Site**: Enter `localhost` for development
3. **Copy Keys**:
```env
NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4xxxxx
TURNSTILE_SECRET_KEY=0x4xxxxx
```

### Meilisearch

**Option A: Docker (Recommended for dev)**
```bash
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=your-master-key \
  -v $(pwd)/meili_data:/meili_data \
  --name meilisearch \
  getmeili/meilisearch:latest
```

**Option B: Meilisearch Cloud**
1. Sign up at [meilisearch.com/cloud](https://www.meilisearch.com/cloud)
2. Create a project
3. Get host URL and master key

```env
NEXT_PUBLIC_MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_MASTER_KEY=your-master-key
```

### Vercel Cron Secret

Generate a random string:
```bash
openssl rand -base64 32
```

```env
CRON_SECRET=your-random-secret
```

---

## 🗄️ Database Management

### View/Edit Data
```bash
npm run db:studio
```
Opens Prisma Studio at http://localhost:5555

### Reset Database
```bash
npx prisma db push --force-reset
```

### Seed Sample Data
```bash
npm run db:seed
```

---

## 🚀 Deploy to Vercel

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# ... add all variables

# Production deploy
vercel --prod
```

**Important**: Vercel will automatically enable the cron job defined in `vercel.json`.

---

## 🧪 Testing

### Test Cron Job Locally

```bash
curl http://localhost:3000/api/cron/hot-deals \
  -H "Authorization: Bearer your-cron-secret"
```

### Test Rate Limiting

Submit multiple requests quickly to test rate limits:
```bash
# Should hit rate limit after 3 requests
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/deals \
    -H "Content-Type: application/json" \
    -d '{"title":"Test Deal"}'
done
```

---

## 🎨 Customize

### Change Default Locale
Edit `middleware.ts`:
```typescript
defaultLocale: 'ar', // Change to Arabic default
```

### Modify Hot Score Algorithm
Edit `lib/hot-score.ts` to adjust the temperature calculation.

### Add More Categories
See `README.md` for seed script example.

---

## 📞 Troubleshooting

### "Module not found" errors
```bash
npm install
npm run db:generate
```

### Prisma connection issues
- Check your `DATABASE_URL` is correct
- Ensure Supabase project is not paused
- Try using `DIRECT_URL` instead

### Meilisearch not working
```bash
# Check if running
docker ps | grep meilisearch

# View logs
docker logs meilisearch

# Restart
docker restart meilisearch
```

### Build errors
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

---

## 📚 Next Steps

After setup, check out:
- `README.md` - Full documentation
- `prisma/schema.prisma` - Database models
- `app/api/` - API endpoints
- `lib/` - Core utilities
- `messages/` - Add translations

**Happy coding!** 🎉

