# 🔔 Alerts System - Complete Documentation

## Overview

The alerts system allows users to create custom search alerts and receive email notifications when new deals match their criteria. It supports instant notifications (every 5 minutes) and daily digests.

---

## Architecture

### Components

```
┌─────────────────────────────────────────────────────────────┐
│                      User Interface                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Search Page  │  │ Account Page │  │ Alert Modal  │      │
│  │ (Create)     │  │ (Manage)     │  │ (Form)       │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Server Actions                             │
│  createAlert() │ deleteAlert() │ toggleAlert()              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Database                                │
│  Alert Model  │  Notification Model                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Vercel Cron Jobs                          │
│  Instant: */5 * * * *  │  Daily: 0 7 * * *                 │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  Email (Resend)                              │
│  HTML Template  │  Plain Text  │  Top 5 Deals              │
└─────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Alert Model

```prisma
model Alert {
  id            String           @id @default(uuid())
  name          String
  
  // Search criteria
  keyword       String?
  categoryId    String?
  merchantId    String?
  minPrice      Float?
  maxPrice      Float?
  isLocal       Boolean?
  
  // Notification settings
  channel       AlertChannel     @default(EMAIL)
  frequency     AlertFrequency   @default(INSTANT)
  isActive      Boolean          @default(true)
  
  // Timestamps
  createdAt     DateTime         @default(now())
  updatedAt     DateTime         @updatedAt
  lastRunAt     DateTime?
  
  userId        String
  user          User             @relation(...)
  
  notifications Notification[]
}
```

### Notification Model

```prisma
model Notification {
  id        String              @id @default(uuid())
  type      NotificationType    @default(ALERT)
  title     String
  content   String
  read      Boolean             @default(false)
  
  userId    String
  user      User                @relation(...)
  
  alertId   String?
  alert     Alert?              @relation(...)
  
  createdAt DateTime            @default(now())
}
```

---

## Features

### 1. Create Alert

**Location**: `/[locale]/search`

**UI Components**:
- `CreateAlertButton` - Button + Dialog modal
- Pre-fills current search query and filters
- Frequency selector (Instant/Daily)

**Flow**:
```typescript
User clicks "Create Alert" 
  → Modal opens with pre-filled criteria
  → User enters alert name
  → User selects frequency
  → Server action creates alert in DB
  → Toast confirmation
  → Redirect/refresh
```

**Code Example**:
```typescript
const formData = new FormData()
formData.append('name', 'iPhone deals')
formData.append('keyword', 'iPhone')
formData.append('categoryId', 'electronics-uuid')
formData.append('frequency', 'INSTANT')

const result = await createAlert(formData)
```

---

### 2. Manage Alerts

**Location**: `/[locale]/account#alerts`

**UI Components**:
- `AlertsList` - Display all user alerts
- Toggle active/inactive
- Delete alerts
- Show alert criteria

**Features**:
- Badge: Active/Inactive
- Badge: Instant/Daily
- Toggle button (Bell/BellOff icon)
- Delete button (Trash2 icon)
- Display criteria summary

---

### 3. Cron Jobs

**Configuration**: `vercel.json`

```json
{
  "crons": [
    {
      "path": "/api/jobs/alerts-cron?frequency=INSTANT",
      "schedule": "*/5 * * * *"
    },
    {
      "path": "/api/jobs/alerts-cron?frequency=DAILY",
      "schedule": "0 7 * * *"
    }
  ]
}
```

**Schedule**:
- **Instant**: Every 5 minutes (`*/5 * * * *`)
- **Daily**: Every day at 07:00 UTC = 08:00 Morocco time (`0 7 * * *`)

**Endpoint**: `/api/jobs/alerts-cron`

**Security**: Bearer token authentication with `CRON_SECRET`

---

### 4. Email Notifications

**Template Features**:
- Beautiful HTML design
- Responsive layout
- RTL support for Arabic
- Top 5 matching deals
- Price, discount, temperature display
- CTA buttons to view deals
- Manage alerts link

**Content**:
```
🔔 Nouvelle alerte: [Alert Name]

Vous avez [N] nouveaux deals:

1. [Deal Title]
   🏪 [Merchant]
   [Price] MAD  (-[Discount]%)  🔥 [Temp]°
   [View Deal Button]

...

[View All Deals] [Manage Alerts]
```

**Email Service**: Resend

**Template Generation**: `lib/email/templates.ts`
- `generateAlertEmail()` - HTML version
- `generateAlertEmailText()` - Plain text version

---

## Cron Job Logic

### Process Flow

```typescript
1. Authenticate request (Bearer token)
2. Get frequency from query param (INSTANT or DAILY)
3. Fetch active alerts for this frequency
4. For each alert:
   a. Determine time window (since lastRunAt or last 5 min)
   b. Build Prisma query with alert filters
   c. Fetch matching deals (APPROVED, sorted by temperature)
   d. Skip if no new deals
   e. Generate email HTML & text
   f. Send email via Resend
   g. Create Notification rows
   h. Update alert.lastRunAt
5. Return summary (alerts checked, emails sent, errors)
```

### Query Building Example

```typescript
const where: Prisma.DealWhereInput = {
  status: 'APPROVED',
  createdAt: { gte: alert.lastRunAt },
}

if (alert.keyword) {
  where.OR = [
    { title: { contains: alert.keyword, mode: 'insensitive' } },
    { description: { contains: alert.keyword, mode: 'insensitive' } },
    { tags: { has: alert.keyword } },
  ]
}

if (alert.categoryId) where.categoryId = alert.categoryId
if (alert.merchantId) where.merchantId = alert.merchantId
if (alert.minPrice) where.price = { gte: alert.minPrice }
if (alert.maxPrice) where.price = { ...where.price, lte: alert.maxPrice }
if (alert.isLocal !== null) where.isLocal = alert.isLocal

const deals = await prisma.deal.findMany({ where, take: 5 })
```

---

## API Reference

### Server Actions

#### `createAlert(formData: FormData)`

Create a new alert for the authenticated user.

**Parameters**:
- `name` (string) - Alert name
- `keyword` (string?) - Search keyword
- `categoryId` (string?) - Category UUID
- `merchantId` (string?) - Merchant UUID
- `minPrice` (number?) - Minimum price
- `maxPrice` (number?) - Maximum price
- `isLocal` (boolean?) - Local deals only
- `frequency` ('INSTANT' | 'DAILY') - Notification frequency

**Returns**: `{ success: boolean, error?: string, alertId?: string }`

---

#### `deleteAlert(alertId: string)`

Delete an alert (requires ownership).

**Returns**: `{ success: boolean, error?: string }`

---

#### `toggleAlert(alertId: string)`

Toggle alert active status (requires ownership).

**Returns**: `{ success: boolean, error?: string }`

---

### Cron Endpoint

#### `GET /api/jobs/alerts-cron?frequency=INSTANT|DAILY`

Run alerts cron job.

**Headers**:
```
Authorization: Bearer YOUR_CRON_SECRET
```

**Query Params**:
- `frequency`: 'INSTANT' or 'DAILY'

**Response**:
```json
{
  "success": true,
  "frequency": "INSTANT",
  "alerts": 15,
  "processed": 15,
  "sent": 8,
  "errors": 0
}
```

---

## Setup Instructions

### 1. Environment Variables

Add to `.env.local`:

```bash
# Resend (for emails)
RESEND_API_KEY="re_your_api_key"

# Cron Secret (generate a random string)
CRON_SECRET="your-secure-random-string"

# Site URL (for email links)
NEXT_PUBLIC_SITE_URL="https://yourdomain.com"
```

**Generate CRON_SECRET**:
```bash
openssl rand -base64 32
```

---

### 2. Database Migration

Run Prisma migration to create Alert and Notification tables:

```bash
npx prisma migrate dev --name add_alerts
npx prisma generate
```

---

### 3. Configure Resend

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain
3. Create API key
4. Add to `.env.local`

**Important**: Update email "from" address in `app/api/jobs/alerts-cron/route.ts`:

```typescript
from: 'Morocco Deals <alerts@yourdomain.com>'
```

---

### 4. Deploy to Vercel

Vercel automatically detects `vercel.json` and creates cron jobs.

**Set Environment Variables** in Vercel Dashboard:
- `CRON_SECRET`
- `RESEND_API_KEY`
- All other existing variables

**Verify Cron Jobs**:
- Go to Project Settings → Cron Jobs
- Should see 2 cron jobs (INSTANT and DAILY)

---

### 5. Test Locally

**Simulate Cron Job**:

```bash
curl -X GET "http://localhost:3000/api/jobs/alerts-cron?frequency=INSTANT" \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

---

## Usage Examples

### Example 1: Create Alert from Search

User searches for "iPhone" with:
- Category: Electronics
- Max price: 8000 MAD
- Frequency: Instant

```typescript
// Pre-filled in modal
{
  keyword: "iPhone",
  categoryId: "electronics-uuid",
  maxPrice: 8000,
  frequency: "INSTANT"
}
```

User receives emails every 5 minutes when new iPhone deals appear under 8000 MAD.

---

### Example 2: Daily Digest

User creates alert:
- Name: "Local Marrakech Deals"
- City: Marrakech
- Is Local: true
- Frequency: Daily

Every day at 08:00 Morocco time, user receives email with top 5 local Marrakech deals from the last 24 hours.

---

### Example 3: Manage Alerts

User visits `/account#alerts`:
1. See all alerts with status badges
2. Click bell icon to pause/resume
3. Click trash icon to delete
4. Click "+ New Alert" to create

---

## Customization

### Modify Email Template

**File**: `lib/email/templates.ts`

**Customize**:
- Colors and branding
- Logo
- Footer text
- Number of deals (change `deals.slice(0, 5)`)
- Add custom sections

---

### Change Cron Schedule

**File**: `vercel.json`

**Examples**:
```json
// Every 10 minutes
"schedule": "*/10 * * * *"

// Every hour
"schedule": "0 * * * *"

// Daily at 09:00
"schedule": "0 8 * * *"  // 08:00 UTC = 09:00 Morocco (summer)

// Twice daily (morning & evening)
// Add two separate cron entries
```

---

### Add More Notification Channels

Currently supports: EMAIL

To add SMS/Push:
1. Update `AlertChannel` enum in `schema.prisma`
2. Modify cron job to handle different channels
3. Integrate SMS/Push provider (e.g., Twilio, FCM)

---

## Troubleshooting

### Emails Not Sending

**Check**:
1. `RESEND_API_KEY` is set
2. Domain is verified in Resend
3. "From" email matches verified domain
4. Check Resend dashboard for errors

---

### Cron Not Running

**Check**:
1. `vercel.json` is in project root
2. Deployed to Vercel (cron only works in production)
3. Check Vercel logs: Project → Logs → Filter by "Cron"
4. Verify `CRON_SECRET` is set in Vercel

---

### No Deals in Emails

**Possible Causes**:
- No new deals since `lastRunAt`
- Alert criteria too restrictive
- Deals not APPROVED status

**Debug**:
```typescript
// Add logging in cron job
console.log('Alert:', alert.id, 'Query:', where)
console.log('Found deals:', deals.length)
```

---

### Duplicate Emails

**Check**:
- Multiple cron jobs running
- `lastRunAt` not updating
- Overlapping time windows

**Fix**: Ensure atomic `lastRunAt` updates after sending.

---

## Performance Considerations

### For Large User Base

**Current Implementation**: Sequential processing (one alert at a time)

**Optimizations**:
1. **Batch Processing**: Group alerts by similar criteria
2. **Queue System**: Use Vercel Queue or BullMQ
3. **Parallel Processing**: Use `Promise.all()` with concurrency limit
4. **Caching**: Cache common queries (e.g., top deals)

**Example Parallel Processing**:
```typescript
const CONCURRENCY = 10
for (let i = 0; i < alerts.length; i += CONCURRENCY) {
  const batch = alerts.slice(i, i + CONCURRENCY)
  await Promise.all(batch.map(processAlert))
}
```

---

### Rate Limiting

**Resend Limits**:
- Free: 100 emails/day
- Pro: 50,000 emails/month

**Recommendation**: 
- Monitor usage
- Implement user limits
- Upgrade plan as needed

---

## Testing

### Manual Testing

1. **Create Alert**:
   - Go to `/search`
   - Enter search criteria
   - Click "Create Alert"
   - Verify in `/account#alerts`

2. **Test Cron**:
   ```bash
   curl -X GET "http://localhost:3000/api/jobs/alerts-cron?frequency=INSTANT" \
     -H "Authorization: Bearer YOUR_CRON_SECRET"
   ```

3. **Check Email**:
   - Verify email received
   - Check HTML rendering
   - Click links to verify

---

### Automated Testing

```typescript
// Example: Test alert creation
describe('Alert Creation', () => {
  it('should create alert with valid data', async () => {
    const formData = new FormData()
    formData.append('name', 'Test Alert')
    formData.append('keyword', 'test')
    formData.append('frequency', 'INSTANT')
    
    const result = await createAlert(formData)
    expect(result.success).toBe(true)
  })
})
```

---

## Security

### Authentication

- All alert actions require authentication
- User can only manage their own alerts
- Server-side guards on all endpoints

### Cron Job Security

- Protected by `CRON_SECRET` bearer token
- Only Vercel cron can access (production)
- Local testing requires manual header

**Important**: Keep `CRON_SECRET` secure and never commit to git.

---

## Monitoring

### Vercel Logs

Monitor cron execution:
1. Vercel Dashboard → Project → Logs
2. Filter: "Cron" or "/api/jobs/alerts-cron"
3. Check for errors

### Resend Dashboard

Track email delivery:
- Delivery status
- Open rates
- Bounce rates
- Failed sends

---

## Future Enhancements

- [ ] In-app notifications (Bell icon dropdown)
- [ ] SMS alerts
- [ ] Push notifications (PWA)
- [ ] Alert templates (save common searches)
- [ ] Alert sharing (public alerts)
- [ ] Advanced scheduling (weekdays only, time ranges)
- [ ] Alert analytics (deals matched, emails opened)
- [ ] Bulk alert management
- [ ] Alert export/import

---

## File Structure

```
morocco-deals/
├── prisma/
│   └── schema.prisma              ← Alert & Notification models
├── app/
│   ├── actions/
│   │   └── alerts.ts              ← Server actions
│   ├── api/
│   │   └── jobs/
│   │       └── alerts-cron/
│   │           └── route.ts       ← Cron endpoint
│   └── [locale]/
│       └── (auth)/
│           └── account/
│               └── page.tsx       ← Alerts management UI
├── components/
│   ├── alerts/
│   │   └── alerts-list.tsx        ← Alerts list component
│   └── search/
│       └── create-alert-button.tsx ← Create alert modal
├── lib/
│   └── email/
│       └── templates.ts           ← Email templates
├── vercel.json                    ← Cron configuration
└── .env.example                   ← Environment variables template
```

---

## Quick Reference

### Create Alert

```typescript
import { createAlert } from '@/app/actions/alerts'

const formData = new FormData()
formData.append('name', 'My Alert')
formData.append('keyword', 'iPhone')
formData.append('frequency', 'INSTANT')

const result = await createAlert(formData)
```

### Delete Alert

```typescript
import { deleteAlert } from '@/app/actions/alerts'

const result = await deleteAlert(alertId)
```

### Toggle Alert

```typescript
import { toggleAlert } from '@/app/actions/alerts'

const result = await toggleAlert(alertId)
```

---

## Support

For issues or questions:
1. Check this documentation
2. Review Vercel logs
3. Check Resend dashboard
4. Verify environment variables
5. Test cron endpoint manually

---

**✅ Alerts System Ready for Production!**

Users can now create custom search alerts and receive instant or daily email notifications when new deals match their criteria. The system is scalable, secure, and fully integrated with the Morocco Deals platform.

