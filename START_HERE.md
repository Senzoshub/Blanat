# 🎯 START HERE - Morocco Deals

## ✅ What's Done

Your **complete hot deals platform scaffold** is ready! 

- ✅ Next.js 14 + TypeScript
- ✅ Tailwind CSS + shadcn/ui (12 components)
- ✅ Supabase Auth + Prisma ORM
- ✅ Upstash Redis (rate limiting + caching)
- ✅ Meilisearch integration
- ✅ Resend email client
- ✅ Cloudflare Turnstile
- ✅ French/Arabic i18n with RTL
- ✅ Complete API routes
- ✅ Hot score algorithm
- ✅ Vercel Cron setup

---

## 🚀 Quick Start (3 Steps)

### 1️⃣ Set Up Services (10 minutes)

Get API keys from:
- [Supabase](https://supabase.com) - Database & Auth
- [Upstash](https://upstash.com) - Redis
- [Resend](https://resend.com) - Email (optional for dev)
- [Cloudflare Turnstile](https://cloudflare.com) - Captcha

### 2️⃣ Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your API keys
```

### 3️⃣ Run Locally

```bash
# Install & setup
npm install
npm run db:push
npm run db:seed

# Start Meilisearch (Docker)
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=dev-key \
  getmeili/meilisearch:latest

# Run dev server
npm run dev
```

**Visit:** http://localhost:3000/fr or /ar

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| **SETUP.md** | Detailed setup instructions |
| **COMMANDS.md** | All terminal commands |
| **README.md** | Full documentation |
| **PROJECT_SUMMARY.md** | Architecture overview |

---

## 🏗️ What to Build Next

### Frontend Components Needed
1. **Deal Components**
   - Deal list with filters
   - Deal detail page
   - Deal submission form
   - Vote buttons (up/down)

2. **Auth Pages**
   - Login/signup forms
   - Password reset
   - User profile

3. **Features**
   - Comments system
   - Search bar with autocomplete
   - Category navigation
   - Admin moderation panel

### Example Component Structure
```tsx
// components/deals/deal-list.tsx
'use client'

import { useEffect, useState } from 'react'
import { DealCard } from './deal-card'

export function DealList() {
  const [deals, setDeals] = useState([])
  
  useEffect(() => {
    fetch('/api/deals')
      .then(res => res.json())
      .then(setDeals)
  }, [])
  
  return (
    <div className="grid gap-4">
      {deals.map(deal => (
        <DealCard key={deal.id} deal={deal} />
      ))}
    </div>
  )
}
```

---

## 🗂️ Key Files to Know

### Database
- `prisma/schema.prisma` - 5 models (User, Deal, Vote, Comment, Category)
- `lib/prisma.ts` - Database client

### API Routes
- `app/api/deals/route.ts` - List & create deals
- `app/api/votes/route.ts` - Vote system
- `app/api/search/route.ts` - Meilisearch endpoint
- `app/api/cron/hot-deals/route.ts` - Update hot scores

### Utilities
- `lib/hot-score.ts` - Hot algorithm (Reddit-style)
- `lib/redis/ratelimit.ts` - 4 rate limiters
- `lib/redis/cache.ts` - Caching helpers
- `lib/validations/deal.ts` - Zod schemas

### i18n
- `messages/fr.json` - French translations
- `messages/ar.json` - Arabic translations
- `middleware.ts` - Locale routing

---

## 🎨 UI Components Available

All from shadcn/ui:
```bash
Button, Card, Input, Textarea, Badge, Avatar,
Dialog, Dropdown Menu, Select, Label, Form, Sonner
```

**Sample:** `components/deals/deal-card.tsx`

---

## 🧪 Test Your Setup

```bash
# 1. Check types
npx tsc --noEmit

# 2. View database
npm run db:studio

# 3. Test API
curl http://localhost:3000/api/deals

# 4. Test search
curl "http://localhost:3000/api/search?q=test"
```

---

## 🔐 Important: Supabase RLS

**After deploying**, enable Row Level Security in Supabase:

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Example policy: Users can read approved deals
CREATE POLICY "Anyone can view approved deals"
ON deals FOR SELECT
USING (status = 'APPROVED');

-- Example policy: Users can only vote once per deal
CREATE POLICY "Users can manage their own votes"
ON votes FOR ALL
USING (auth.uid() = user_id);
```

---

## 🚀 Deploy to Production

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial Morocco Deals scaffold"
git remote add origin YOUR_REPO_URL
git push -u origin main

# 2. Deploy to Vercel
vercel --prod

# 3. Add all env vars in Vercel dashboard
```

Vercel will automatically:
- Build your app
- Enable the cron job
- Set up serverless functions

---

## 💡 Architecture Decisions

### Why Redis?
- Rate limiting (prevent spam)
- Hot score caching (reduce DB load)
- Session storage (future use)

### Why Meilisearch?
- Instant search (< 50ms)
- Typo-tolerant
- Faceted filtering
- Better than native Postgres for search

### Hot Score Algorithm
Based on Reddit's algorithm:
- New deals with votes rise quickly
- Old deals decay over time
- Cached for 5 minutes
- Updated every 10 minutes via cron

### i18n Approach
- Route-based (`/fr/`, `/ar/`)
- Automatic RTL for Arabic
- Font switching (Inter/Cairo)
- Server-side translations

---

## 🎯 Feature Ideas

**Short-term:**
- [ ] Deal submission with image upload
- [ ] Voting system with animations
- [ ] Comment threads
- [ ] User profiles
- [ ] Email alerts for hot deals

**Long-term:**
- [ ] Price history tracking
- [ ] Browser extension
- [ ] Mobile apps (React Native)
- [ ] Merchant dashboard
- [ ] Affiliate link tracking
- [ ] Push notifications

---

## 📊 Database Schema

```
User (Supabase Auth)
  ↓ has many
Deal
  ↓ belongs to Category
  ↓ has many Votes
  ↓ has many Comments (nested)
```

**5 Models Total** with proper indexes and relations.

---

## ❓ Need Help?

1. **Check docs:** Start with `SETUP.md`
2. **Commands:** See `COMMANDS.md`
3. **Architecture:** Read `PROJECT_SUMMARY.md`
4. **TypeScript errors:** Run `npx tsc --noEmit`
5. **Database issues:** Use `npm run db:studio`

---

## ✅ Pre-Deployment Checklist

- [ ] All env vars set in Vercel
- [ ] Supabase project created
- [ ] Database migrated (`npm run db:push`)
- [ ] Categories seeded (`npm run db:seed`)
- [ ] Meilisearch instance running
- [ ] Resend domain verified
- [ ] RLS policies enabled
- [ ] Test API endpoints
- [ ] Test both locales (FR/AR)

---

## 🎉 You're Ready!

This is a **production-grade scaffold**. All the hard infrastructure work is done:
- Authentication ✅
- Database ✅
- Caching ✅
- Search ✅
- Email ✅
- i18n ✅
- Rate limiting ✅
- Security ✅

**Now build your amazing UI and features!** 🚀

---

**Next Step:** Open `SETUP.md` for detailed service configuration.

