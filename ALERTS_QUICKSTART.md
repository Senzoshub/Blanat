# 🔔 Alerts System - Quick Reference

## Setup (5 minutes)

### 1. Environment Variables

```bash
RESEND_API_KEY="re_your_api_key"
CRON_SECRET="$(openssl rand -base64 32)"
NEXT_PUBLIC_SITE_URL="https://yourdomain.com"
```

### 2. Database Migration

```bash
npx prisma migrate dev --name add_alerts
npx prisma generate
```

### 3. Update Email From Address

In `app/api/jobs/alerts-cron/route.ts` line 81:
```typescript
from: 'Morocco Deals <alerts@yourdomain.com>' // ← Change this
```

### 4. Deploy

```bash
git add .
git commit -m "Add alerts system"
git push
```

Vercel will automatically create cron jobs from `vercel.json`.

---

## How It Works

### User Flow

```
Search Page → "Create Alert" → Modal → Save
                                        ↓
Account Page → "My Alerts" → Toggle/Delete
                                        ↓
Cron (every 5 min) → Check new deals → Send email
```

### Cron Schedule

- **Instant**: Every 5 minutes (`*/5 * * * *`)
- **Daily**: 08:00 Morocco time (`0 7 * * *` UTC)

---

## Testing

### Local Cron Test

```bash
curl -X GET "http://localhost:3000/api/jobs/alerts-cron?frequency=INSTANT" \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

### Production Cron

Vercel runs automatically. Check logs:
- Vercel Dashboard → Logs → Filter "Cron"

---

## User Actions

### Create Alert (Search Page)

1. Go to `/search`
2. Enter search criteria
3. Click **"Create Alert"**
4. Choose frequency (Instant/Daily)
5. Save

### Manage Alerts (Account Page)

1. Go to `/account#alerts`
2. **Bell icon** = Toggle active/inactive
3. **Trash icon** = Delete alert
4. **+ New Alert** = Go to search page

---

## Email Example

```
🔔 Nouvelle alerte: iPhone deals

Vous avez 3 nouveaux deals:

1. iPhone 15 Pro 256GB
   🏪 Jumia
   7999 MAD  (-20%)  🔥🔥 250°
   [Voir le deal]

...

[Voir tous les deals] [Gérer mes alertes]
```

---

## Configuration

### Frequency

Edit `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/jobs/alerts-cron?frequency=INSTANT",
      "schedule": "*/5 * * * *"  ← Every 5 min
    },
    {
      "path": "/api/jobs/alerts-cron?frequency=DAILY",
      "schedule": "0 7 * * *"    ← 08:00 Morocco time
    }
  ]
}
```

### Email Template

Edit `lib/email/templates.ts`:
- Change colors, fonts, layout
- Modify number of deals (line 45: `deals.slice(0, 5)`)
- Add custom sections

---

## Database Schema

### Alert Fields

- `name`: Alert name
- `keyword`: Search term (optional)
- `categoryId`: Filter by category (optional)
- `merchantId`: Filter by merchant (optional)
- `minPrice` / `maxPrice`: Price range (optional)
- `isLocal`: Local deals only (optional)
- `frequency`: INSTANT or DAILY
- `isActive`: Enable/disable
- `lastRunAt`: Last execution time

### Notification

- Creates one row per deal per alert
- Displayed in account page (future)
- Tracks email history

---

## File Reference

```
prisma/schema.prisma              ← Models
app/actions/alerts.ts             ← Create/Delete/Toggle
app/api/jobs/alerts-cron/route.ts ← Cron endpoint
lib/email/templates.ts            ← Email HTML
components/alerts/alerts-list.tsx ← UI list
components/search/create-alert-button.tsx ← Create modal
vercel.json                       ← Cron config
.env.example                      ← Add CRON_SECRET, RESEND_API_KEY
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Emails not sending | Check RESEND_API_KEY, verify domain |
| Cron not running | Deploy to Vercel, check logs |
| No deals in email | No new deals since lastRunAt |
| Duplicate emails | Check multiple cron jobs, verify lastRunAt updates |

---

## Quick Commands

```bash
# Generate Prisma client
npx prisma generate

# Run migration
npx prisma migrate dev

# Test cron locally
curl -H "Authorization: Bearer YOUR_SECRET" \
  http://localhost:3000/api/jobs/alerts-cron?frequency=INSTANT

# View cron logs (production)
vercel logs --filter=cron
```

---

## Key Numbers

- **5 min**: Instant alert interval
- **08:00**: Daily alert time (Morocco)
- **5 deals**: Max per email
- **24h**: Time window for new accounts

---

**That's it!** The alerts system is production-ready. 🚀

For detailed documentation, see `ALERTS_FEATURE.md`.

