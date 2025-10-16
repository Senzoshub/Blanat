# 🔥 Morocco Deals - Hot Deals Platform

A Dealabs-style hot deals platform built for Morocco with full bilingual support (French/Arabic + RTL).

## 📋 TODO

- [ ] **Accessibility**: Aim for Lighthouse accessibility score >= 90

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **UI**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (Postgres) + Prisma ORM
- **Caching**: Upstash Redis (rate limits + hot score cache)
- **Search**: Meilisearch (instant search)
- **Email**: Resend
- **Cron**: Vercel Cron (hot deals alerts)
- **i18n**: next-intl (fr/ar with RTL)
- **Security**: Cloudflare Turnstile

## 📋 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file:

```bash
cp .env.example .env.local
```

Fill in all the required values:

#### Supabase Setup
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Get your project URL and anon key from Settings → API
3. Get your service role key (keep it secret!)
4. Get your database connection string from Settings → Database

#### Upstash Redis
1. Go to [upstash.com](https://upstash.com) and create a new Redis database
2. Copy the REST URL and token

#### Meilisearch
Run locally with Docker:
```bash
docker run -d -p 7700:7700 \
  -e MEILI_MASTER_KEY=your-master-key \
  getmeili/meilisearch:latest
```

Or use [Meilisearch Cloud](https://www.meilisearch.com/cloud)

#### Resend
1. Go to [resend.com](https://resend.com) and create an account
2. Add and verify your domain
3. Get your API key

#### Cloudflare Turnstile
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to Turnstile
3. Create a new site and get your site key and secret key

### 3. Set Up Database

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Open Prisma Studio to manage data
npx prisma studio
```

### 4. Initialize Meilisearch

The search index will be automatically configured on first use, or you can manually initialize:

```typescript
import { initializeMeilisearch } from '@/lib/meilisearch/client'
await initializeMeilisearch()
```

### 5. Seed Initial Data (Optional)

Create some categories:

```bash
npx prisma db seed
```

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const categories = [
    { name: 'Électronique', nameAr: 'إلكترونيات', slug: 'electronique', icon: '📱' },
    { name: 'Mode', nameAr: 'موضة', slug: 'mode', icon: '👕' },
    { name: 'Maison', nameAr: 'منزل', slug: 'maison', icon: '🏠' },
    { name: 'Sports', nameAr: 'رياضة', slug: 'sports', icon: '⚽' },
    { name: 'Voyages', nameAr: 'سفر', slug: 'voyages', icon: '✈️' },
  ]

  for (const category of categories) {
    await prisma.category.create({ data: category })
  }
}

main()
```

Add to `package.json`:
```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

### 6. Run Development Server

```bash
npm run dev
```

Visit:
- French: http://localhost:3000/fr
- Arabic: http://localhost:3000/ar

## 🔧 Key Features

### ✅ Implemented
- Complete project scaffolding
- Prisma schema with all models
- Supabase authentication setup
- Redis rate limiting and caching
- Meilisearch integration
- Email notifications setup
- Bilingual support (FR/AR) with RTL
- Cloudflare Turnstile integration
- Hot score algorithm (Reddit-style)
- API routes for deals, votes, search
- Vercel cron for hot deals updates

### 🚧 To Implement
- Frontend components (Deal cards, forms, etc.)
- User authentication flows
- Deal submission form with image upload
- Comments system
- User profiles
- Admin moderation panel
- Email alert subscriptions
- PWA support

## 📁 Project Structure

```
morocco-deals/
├── app/
│   ├── [locale]/          # Localized routes
│   │   ├── (auth)/        # Auth pages
│   │   ├── (main)/        # Main app pages
│   │   ├── layout.tsx     # Locale layout
│   │   └── page.tsx       # Home page
│   └── api/               # API routes
│       ├── deals/
│       ├── votes/
│       ├── search/
│       └── cron/
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── deals/            # Deal-specific components
│   └── auth/             # Auth components
├── lib/                  # Utilities
│   ├── supabase/         # Supabase clients
│   ├── redis/            # Redis & rate limiting
│   ├── meilisearch/      # Search client
│   ├── email/            # Email client
│   └── validations/      # Zod schemas
├── types/                # TypeScript types
├── messages/             # i18n translations
│   ├── fr.json
│   └── ar.json
├── prisma/
│   └── schema.prisma     # Database schema
└── middleware.ts         # i18n middleware
```

## 🎨 Hot Score Algorithm

The platform uses a modified Reddit hot ranking algorithm:

- Upvotes increase temperature
- Downvotes decrease temperature
- Time decay: older deals lose heat
- Scores updated every 10 minutes via cron
- Cached in Redis for performance

## 🌍 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add SUPABASE_SERVICE_ROLE_KEY
# ... add all env vars

# Deploy to production
vercel --prod
```

Vercel will automatically:
- Build your Next.js app
- Set up cron jobs from `vercel.json`
- Enable edge functions

## 📝 Environment Variables Reference

| Variable | Service | Purpose |
|----------|---------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase | Public Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | Server-side operations |
| `DATABASE_URL` | Supabase | Prisma connection string |
| `DIRECT_URL` | Supabase | Direct connection (no pooling) |
| `UPSTASH_REDIS_REST_URL` | Upstash | Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash | Redis authentication |
| `NEXT_PUBLIC_MEILISEARCH_HOST` | Meilisearch | Search server URL |
| `MEILISEARCH_MASTER_KEY` | Meilisearch | Admin key |
| `RESEND_API_KEY` | Resend | Email API key |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare | Public captcha key |
| `TURNSTILE_SECRET_KEY` | Cloudflare | Server verification key |
| `CRON_SECRET` | Custom | Secure cron endpoints |

## 🔐 Security

- Rate limiting on all major endpoints
- Captcha on deal submissions
- Supabase Row Level Security (configure in Supabase)
- Server-side validation with Zod
- Protected cron endpoints

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! This is a starting scaffold - build amazing features on top of it.
# Marodeals
# Blanate
