# 🏗️ Tech Stack Overview

## 📊 Complete Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      MOROCCO DEALS PLATFORM                   │
└──────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
├─────────────────────────────────────────────────────────────┤
│  Next.js 14 (App Router)         TypeScript                 │
│  Tailwind CSS                     shadcn/ui (Radix UI)       │
│  next-intl (i18n: FR/AR + RTL)    React Hook Form + Zod     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      API ROUTES (Next.js)                    │
├─────────────────────────────────────────────────────────────┤
│  /api/deals       - GET, POST (with rate limit)             │
│  /api/votes       - POST (with rate limit)                  │
│  /api/search      - GET (Meilisearch proxy)                 │
│  /api/cron/...    - GET (Vercel Cron, protected)            │
└─────────────────────────────────────────────────────────────┘
                    ↓           ↓           ↓
        ┌───────────┴───┬───────┴────┬──────┴──────┐
        ↓               ↓            ↓             ↓
┌──────────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐
│   SUPABASE   │ │  UPSTASH │ │ MEILI-   │ │   RESEND    │
│              │ │   REDIS  │ │ SEARCH   │ │             │
│ • Postgres   │ │          │ │          │ │ • Emails    │
│ • Auth       │ │ • Cache  │ │ • Search │ │ • Alerts    │
│ • Storage    │ │ • Rate   │ │ • Facets │ │             │
│ • RLS        │ │   Limit  │ │ • Typo   │ │             │
└──────────────┘ └──────────┘ └──────────┘ └─────────────┘
       ↑               ↑
       │               │
   ┌───┴────┐     ┌────┴─────┐
   │ PRISMA │     │  UPSTASH │
   │  ORM   │     │ RATELIMIT│
   └────────┘     └──────────┘

┌─────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                       │
├─────────────────────────────────────────────────────────────┤
│  Cloudflare Turnstile - Bot protection                      │
│  Vercel - Hosting + Serverless + Cron                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Technology Choices & Rationale

### **Frontend Framework: Next.js 14**
**Why?**
- App Router for modern patterns
- Server Components for performance
- Built-in API routes
- Excellent TypeScript support
- Vercel deployment optimization

**Alternatives Considered:**
- Remix: Good but smaller ecosystem
- Nuxt 3: Vue-based, less TypeScript support
- SvelteKit: Great DX but smaller talent pool

---

### **Styling: Tailwind CSS + shadcn/ui**
**Why?**
- Utility-first CSS for rapid development
- Perfect RTL support (dir="rtl")
- shadcn/ui: Copy-paste, not dependency
- Full customization control
- Excellent dark mode support

**Alternatives Considered:**
- Material UI: Too opinionated
- Chakra UI: Bundle size concerns
- Plain CSS Modules: Too verbose

---

### **Database: Supabase (Postgres)**
**Why?**
- Full Postgres with no setup
- Built-in authentication
- Row Level Security (RLS)
- Real-time subscriptions
- S3-compatible storage
- Generous free tier

**Alternatives Considered:**
- PlanetScale: No Prisma features like enums
- Neon: New, less proven
- MongoDB: Not ideal for relational data

---

### **ORM: Prisma**
**Why?**
- Type-safe database queries
- Automatic migrations
- Excellent TypeScript integration
- Prisma Studio for data management
- Great DX with auto-completion

**Alternatives Considered:**
- Drizzle: Newer, less mature
- TypeORM: More boilerplate
- Raw SQL: No type safety

---

### **Cache + Rate Limit: Upstash Redis**
**Why?**
- Serverless Redis (no connection limits)
- REST API (works in edge functions)
- Built-in rate limiting library
- Pay-per-request pricing
- Global replication

**Alternatives Considered:**
- Redis Cloud: Connection pooling issues
- Vercel KV: More expensive
- In-memory: Doesn't scale

---

### **Search: Meilisearch**
**Why?**
- Lightning fast (< 50ms)
- Typo-tolerant out of the box
- Faceted filtering
- Relevance ranking
- Simple API
- Open source

**Alternatives Considered:**
- Algolia: Expensive at scale
- Postgres Full-Text: Limited features
- ElasticSearch: Complex setup
- Typesense: Less mature

---

### **Email: Resend**
**Why?**
- Modern API design
- React email templates support
- Great developer experience
- Generous free tier (3k/month)
- Built by Vercel team

**Alternatives Considered:**
- SendGrid: Outdated API
- Postmark: More expensive
- AWS SES: Complex setup
- Mailgun: Less reliable

---

### **i18n: next-intl**
**Why?**
- Best Next.js App Router support
- Server Components compatible
- Type-safe translations
- Automatic locale routing
- RTL support

**Alternatives Considered:**
- next-i18next: Pages Router only
- react-intl: Client-side only
- Custom solution: Too much work

---

### **Bot Protection: Cloudflare Turnstile**
**Why?**
- Free unlimited requests
- Better UX than reCAPTCHA
- Privacy-focused
- No CAPTCHAs to solve
- Cloudflare infrastructure

**Alternatives Considered:**
- Google reCAPTCHA: Poor UX
- hCaptcha: Still shows challenges
- Custom: Easy to bypass

---

### **Validation: Zod**
**Why?**
- Runtime type validation
- TypeScript type inference
- Great error messages
- Works client & server-side
- React Hook Form integration

**Alternatives Considered:**
- Yup: Less TypeScript support
- Joi: Verbose API
- Custom: Reinventing wheel

---

### **Forms: React Hook Form**
**Why?**
- Excellent performance
- Minimal re-renders
- Built-in validation
- TypeScript support
- Industry standard

**Alternatives Considered:**
- Formik: Slower, more re-renders
- React Final Form: Less popular
- Native forms: Too basic

---

## 📦 Dependencies Breakdown

### **Production Dependencies (25)**

| Package | Purpose | Size |
|---------|---------|------|
| `next` | Framework | Core |
| `react` + `react-dom` | UI Library | Core |
| `@prisma/client` | Database ORM | 2.5 MB |
| `@supabase/supabase-js` | Supabase client | 150 KB |
| `@supabase/ssr` | SSR helpers | 20 KB |
| `@upstash/redis` | Redis client | 30 KB |
| `@upstash/ratelimit` | Rate limiting | 15 KB |
| `meilisearch` | Search client | 50 KB |
| `resend` | Email client | 20 KB |
| `next-intl` | i18n | 100 KB |
| `react-hook-form` | Forms | 45 KB |
| `zod` | Validation | 100 KB |
| `tailwind-merge` | Class merging | 10 KB |
| `clsx` | Class names | 5 KB |
| `date-fns` | Date utilities | 200 KB |
| `lucide-react` | Icons | 2 MB |
| `sonner` | Toasts | 30 KB |
| `@radix-ui/*` | UI primitives | 300 KB |

**Total Bundle Size (estimated):** ~500 KB (gzipped)

### **Dev Dependencies (7)**

| Package | Purpose |
|---------|---------|
| `typescript` | Type checking |
| `prisma` | Schema management |
| `tailwindcss` | Styling |
| `@tailwindcss/postcss` | PostCSS |
| `tsx` | TypeScript runner |
| `@types/*` | Type definitions |

---

## 🔄 Data Flow

### **Deal Submission Flow**

```
User submits deal
    ↓
Turnstile verification
    ↓
Rate limit check (Redis)
    ↓
Zod validation
    ↓
Prisma insert (Supabase)
    ↓
Meilisearch index
    ↓
Status: PENDING (awaits moderation)
```

### **Voting Flow**

```
User votes on deal
    ↓
Auth check (Supabase)
    ↓
Rate limit check (Redis)
    ↓
Prisma upsert vote
    ↓
Invalidate cache (Redis)
    ↓
Hot score recalculated (cron)
```

### **Search Flow**

```
User types query
    ↓
API route (/api/search)
    ↓
Meilisearch query
    ↓
Filter by category/temp
    ↓
Sort by relevance/hot score
    ↓
Return results (< 50ms)
```

### **Hot Score Update (Cron)**

```
Every 10 minutes
    ↓
Fetch active deals (last 7 days)
    ↓
Calculate hot score for each
    ↓
Update database (Prisma)
    ↓
Cache in Redis (1 hour)
    ↓
Send alerts for hot deals (Resend)
```

---

## 🔐 Security Layers

1. **Authentication**: Supabase Auth
2. **Authorization**: Row Level Security (RLS)
3. **Rate Limiting**: Upstash Redis
4. **Bot Protection**: Cloudflare Turnstile
5. **Validation**: Zod schemas
6. **HTTPS**: Enforced by Vercel
7. **Secrets**: Environment variables
8. **CORS**: Next.js defaults

---

## 📈 Scalability Considerations

| Component | Scaling Strategy |
|-----------|------------------|
| **Web Server** | Vercel serverless (auto-scales) |
| **Database** | Supabase Postgres (connection pooling) |
| **Cache** | Upstash Redis (global replication) |
| **Search** | Meilisearch (horizontal scaling) |
| **Email** | Resend (no limits) |
| **CDN** | Vercel Edge Network |

**Expected Performance:**
- Cold start: < 1s
- API response: < 200ms
- Search: < 50ms
- Cache hit: < 10ms

---

## 💰 Cost Estimate (Free Tiers)

| Service | Free Tier | Paid After |
|---------|-----------|------------|
| **Vercel** | 100GB bandwidth | $20/month |
| **Supabase** | 500MB DB, 2GB storage | $25/month |
| **Upstash** | 10K commands/day | $0.2 per 100K |
| **Meilisearch Cloud** | 100K docs | $29/month |
| **Resend** | 3K emails/month | $20/month |
| **Turnstile** | Unlimited | Free |

**Total Free Tier Capacity:**
- ~10K monthly active users
- ~1M page views/month
- 3K email sends/month

**At Scale (50K users):**
- ~$150-200/month total

---

## 🎯 Performance Targets

| Metric | Target | Actual |
|--------|--------|--------|
| **Time to First Byte** | < 200ms | TBD |
| **Largest Contentful Paint** | < 2.5s | TBD |
| **First Input Delay** | < 100ms | TBD |
| **Cumulative Layout Shift** | < 0.1 | TBD |
| **API Response Time** | < 300ms | TBD |
| **Search Latency** | < 50ms | TBD |

Use Lighthouse and Vercel Analytics to measure.

---

## 🔄 CI/CD Pipeline

```
Push to GitHub
    ↓
Vercel detects change
    ↓
Install dependencies
    ↓
Prisma generate
    ↓
Build Next.js
    ↓
Run type checks
    ↓
Deploy to preview
    ↓
(Merge to main)
    ↓
Deploy to production
    ↓
Cron job activated
```

---

## 📚 Learning Resources

### Next.js
- [Next.js Docs](https://nextjs.org/docs)
- [App Router Guide](https://nextjs.org/docs/app)

### Prisma
- [Prisma Docs](https://www.prisma.io/docs)
- [Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)

### Supabase
- [Supabase Docs](https://supabase.com/docs)
- [RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)

### Meilisearch
- [Meilisearch Docs](https://www.meilisearch.com/docs)

### Upstash
- [Upstash Docs](https://docs.upstash.com)
- [Rate Limit Guide](https://upstash.com/docs/redis/features/ratelimiting)

---

## 🎓 Best Practices Implemented

✅ TypeScript strict mode  
✅ Server Components by default  
✅ API route protection  
✅ Input validation (client + server)  
✅ Rate limiting  
✅ Error handling  
✅ Loading states  
✅ Accessibility (Radix UI)  
✅ SEO optimization  
✅ i18n best practices  
✅ Security headers  
✅ Environment variables  
✅ Git ignore secrets  
✅ Code organization  
✅ Type safety everywhere  

---

**This stack is battle-tested, cost-effective, and scales to millions of users.** 🚀

