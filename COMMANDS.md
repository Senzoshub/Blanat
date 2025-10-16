# 🔧 Quick Command Reference

## 📦 Installation & Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Then edit .env.local with your actual values

# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Seed initial data (categories)
npm run db:seed
```

---

## 🚀 Development

```bash
# Start dev server
npm run dev

# Visit:
# French: http://localhost:3000/fr
# Arabic: http://localhost:3000/ar

# Open Prisma Studio (database GUI)
npm run db:studio
```

---

## 🗄️ Database Commands

```bash
# Generate Prisma Client after schema changes
npm run db:generate

# Push schema changes to database
npm run db:push

# Reset database (⚠️ deletes all data)
npx prisma db push --force-reset

# Open Prisma Studio
npm run db:studio

# Seed categories
npm run db:seed

# View Prisma schema
cat prisma/schema.prisma
```

---

## 🔍 Meilisearch Commands

```bash
# Start Meilisearch with Docker
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=your-master-key \
  -v $(pwd)/meili_data:/meili_data \
  --name meilisearch \
  getmeili/meilisearch:latest

# Check Meilisearch status
curl http://localhost:7700/health

# Stop Meilisearch
docker stop meilisearch

# Restart Meilisearch
docker restart meilisearch

# View Meilisearch logs
docker logs meilisearch

# Remove Meilisearch container
docker rm -f meilisearch
```

---

## 🧪 Testing API Endpoints

```bash
# Test deals endpoint (GET)
curl http://localhost:3000/api/deals

# Test search endpoint
curl "http://localhost:3000/api/search?q=electronics"

# Test cron endpoint (needs CRON_SECRET)
curl http://localhost:3000/api/cron/hot-deals \
  -H "Authorization: Bearer your-cron-secret"

# Submit a deal (needs auth)
curl -X POST http://localhost:3000/api/deals \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Deal",
    "description": "This is a test deal",
    "url": "https://example.com",
    "categoryId": "your-category-id",
    "turnstileToken": "test-token"
  }'
```

---

## 🚀 Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod

# Set environment variable
vercel env add VARIABLE_NAME

# Pull environment variables
vercel env pull .env.local

# View deployments
vercel ls

# View logs
vercel logs
```

---

## 🔧 Build & Type Checking

```bash
# Build for production
npm run build

# Type check
npx tsc --noEmit

# Lint (if eslint configured)
npm run lint
```

---

## 📊 Service Setup Commands

### Supabase
```bash
# Get project URL and keys from dashboard
open https://supabase.com/dashboard

# Test connection
curl https://your-project.supabase.co/rest/v1/ \
  -H "apikey: your-anon-key"
```

### Upstash Redis
```bash
# Test Redis connection
curl $UPSTASH_REDIS_REST_URL/get/test \
  -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN"
```

### Resend
```bash
# Test email sending
curl -X POST https://api.resend.com/emails \
  -H "Authorization: Bearer $RESEND_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "onboarding@resend.dev",
    "to": "your-email@example.com",
    "subject": "Test Email",
    "html": "<p>It works!</p>"
  }'
```

---

## 🧹 Cleanup Commands

```bash
# Clean Next.js cache
rm -rf .next

# Clean node_modules
rm -rf node_modules
npm install

# Clean Prisma Client
rm -rf node_modules/.prisma
npm run db:generate

# Remove all Docker containers
docker stop meilisearch
docker rm meilisearch
```

---

## 🔑 Generate Secrets

```bash
# Generate CRON_SECRET
openssl rand -base64 32

# Generate random password
openssl rand -hex 16

# Generate UUID
uuidgen
```

---

## 📝 Useful Git Commands

```bash
# Initialize git repo
git init

# Add all files
git add .

# Initial commit
git commit -m "Initial commit: Morocco Deals scaffold"

# Add remote (GitHub)
git remote add origin https://github.com/yourusername/morocco-deals.git

# Push to GitHub
git push -u origin main
```

---

## 🐛 Troubleshooting Commands

```bash
# Check Node version
node -v  # Should be >= 18

# Check npm version
npm -v

# Check if ports are in use
lsof -i :3000  # Next.js
lsof -i :7700  # Meilisearch
lsof -i :5555  # Prisma Studio

# Kill process on port
kill -9 $(lsof -t -i:3000)

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check environment variables
printenv | grep NEXT_PUBLIC
printenv | grep DATABASE_URL
```

---

## 📦 Package Management

```bash
# Install new package
npm install package-name

# Install dev dependency
npm install -D package-name

# Update all packages
npm update

# Check for outdated packages
npm outdated

# Audit for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

---

## 🎨 Shadcn Commands

```bash
# Add new component
npx shadcn@latest add [component-name]

# Examples:
npx shadcn@latest add button
npx shadcn@latest add dialog
npx shadcn@latest add table

# List available components
npx shadcn@latest add
```

---

## 📊 Database Queries (Prisma Studio Alternative)

```bash
# Connect to PostgreSQL directly
psql $DATABASE_URL

# Or via Supabase SQL Editor:
# Go to https://supabase.com/dashboard → SQL Editor
```

---

## 🔄 Common Workflows

### After Schema Change
```bash
npm run db:generate
npm run db:push
```

### Fresh Start
```bash
rm -rf node_modules .next
npm install
npm run db:generate
npm run dev
```

### Before Deployment
```bash
npm run db:generate
npm run build
npm run db:seed  # Only first time
vercel --prod
```

### Reset Everything
```bash
docker stop meilisearch
docker rm meilisearch
rm -rf node_modules .next meili_data
npx prisma db push --force-reset
npm install
npm run db:seed
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=your-key \
  getmeili/meilisearch:latest
npm run dev
```

---

## 💡 Pro Tips

```bash
# Run multiple commands in parallel
npm run dev & npm run db:studio &

# Watch logs in real-time
tail -f .next/server/*.log

# Find large files
du -sh * | sort -rh | head -10

# Count lines of code
find . -name '*.ts' -o -name '*.tsx' | xargs wc -l

# Search for TODO comments
grep -r "TODO" --include="*.ts" --include="*.tsx"
```

---

## 🎯 Quick Start (One-liner)

```bash
cp .env.example .env.local && npm install && npm run db:generate && npm run db:push && npm run db:seed && docker run -d -p 7700:7700 -e MEILI_MASTER_KEY=dev-key getmeili/meilisearch:latest && npm run dev
```

⚠️ **Remember to edit `.env.local` with your actual API keys before running!**

---

For more details, see:
- `README.md` - Full documentation
- `SETUP.md` - Detailed setup guide
- `PROJECT_SUMMARY.md` - Architecture overview

