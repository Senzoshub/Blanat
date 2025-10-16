# 📝 Deal Submission Feature

## ✅ **COMPLETE IMPLEMENTATION**

A production-ready deal submission system with:

- ✅ Protected route (authenticated users only)
- ✅ Comprehensive form with all requested fields
- ✅ Automatic merchant detection from URL
- ✅ Multiple image uploads to Supabase Storage
- ✅ Rate limiting (3/hour, 1/hour for new accounts)
- ✅ Turnstile captcha integration
- ✅ Server actions with validation
- ✅ Toast notifications
- ✅ Redirect to deal detail page
- ✅ Full i18n support (French/Arabic)

---

## 🗄️ **DATABASE SCHEMA UPDATES**

### **New Models**

#### **Merchant**
```prisma
model Merchant {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  domain      String   @unique
  logoUrl     String?
  website     String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  deals       Deal[]
}
```

Auto-created from URL domain when submitting deals.

#### **DealImage**
```prisma
model DealImage {
  id        String   @id @default(uuid())
  url       String
  order     Int      @default(0)
  dealId    String
  deal      Deal     @relation(fields: [dealId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
}
```

Stores multiple images per deal with ordering.

### **Updated Deal Model**
```prisma
model Deal {
  // ... existing fields ...
  tags          String[]    @default([])
  isLocal       Boolean     @default(false)
  city          String?
  merchantId    String?
  merchant      Merchant?   @relation(fields: [merchantId], references: [id])
  images        DealImage[]
}
```

---

## 📋 **FORM FIELDS**

### **Required Fields**
- **Title** (10-200 chars)
- **URL** (valid URL, auto-detects merchant)
- **Description** (20-2000 chars)
- **Category** (dropdown from database)
- **Turnstile Token** (captcha)

### **Optional Fields**
- **Price MAD** (number, optional)
- **Original Price MAD** (number, optional)
- **Tags** (array, max 10)
- **Local/Online Toggle** (boolean)
- **City** (string, shown only if local)
- **Coupon Code** (string, max 50 chars)
- **Expires At** (date)
- **Images** (file upload, max 5)

---

## 🔐 **RATE LIMITING**

### **Rules**
```typescript
Normal users (> 24h old): 3 deals per hour
New users (< 24h old):    1 deal per hour
```

### **Implementation**
```typescript
// lib/rate-limit/deal-submission.ts
- Uses Redis for distributed rate limiting
- Tracks per user ID
- 1-hour sliding window
- Returns remaining submissions
- Graceful failure (fail open)
```

### **User Experience**
- Shows remaining submissions at top of form
- Displays reset time
- Clear error messages when limit exceeded

---

## 🤖 **MERCHANT AUTO-DETECTION**

When user pastes URL:
1. Extract domain (e.g., `jumia.ma` from `https://www.jumia.ma/product`)
2. Check if merchant exists in database
3. If not, create new merchant:
   - `name`: "Jumia" (capitalized from domain)
   - `slug`: "jumia" (lowercase)
   - `domain`: "jumia.ma"
4. Link deal to merchant

### **Popular Merchants Pre-seeded**
```typescript
- jumia.ma → Jumia
- marjane.ma → Marjane
- electroplanet.ma → Electroplanet
- avito.ma → Avito
- amazon.com → Amazon
- aliexpress.com → AliExpress
- shein.com → Shein
```

---

## 📸 **IMAGE UPLOAD SYSTEM**

### **Supabase Storage Setup**

**Bucket:** `deal-images`
**Configuration:**
- Public bucket
- Max file size: 5MB
- Allowed types: JPEG, PNG, WebP, GIF

**Initialize bucket:**
```typescript
import { initializeStorageBucket } from '@/lib/storage/images'
await initializeStorageBucket()
```

Or manually in Supabase Dashboard:
1. Go to Storage
2. Create bucket `deal-images`
3. Make it public
4. Set size limit to 5MB

### **Upload Flow**

1. User selects up to 5 images
2. Client previews images
3. Deal submitted → get `dealId`
4. Images uploaded via `/api/upload-deal-images`
5. URLs saved to `DealImage` table
6. Images displayed in gallery

### **File Structure**
```
deal-images/
  └── {dealId}/
      ├── 0-1234567890.jpg  (first image)
      ├── 1-1234567891.png  (second image)
      └── 2-1234567892.webp (third image)
```

---

## 🛡️ **SECURITY FEATURES**

### **1. Authentication**
```typescript
// Protected route
const { user } = await supabase.auth.getUser()
if (!user) redirect('/login?redirect=/submit')
```

### **2. Rate Limiting**
```typescript
// 3/hour normal users, 1/hour new accounts
const rateLimit = await checkDealSubmissionLimit(userId, isNewAccount)
if (!rateLimit.success) return error
```

### **3. Turnstile Captcha**
```typescript
// Server-side verification
const isValid = await verifyTurnstileToken(token)
if (!isValid) return error
```

### **4. Validation**
```typescript
// Zod schema validation
const result = submitDealSchema.safeParse(data)
if (!result.success) return errors
```

### **5. Ownership Check**
```typescript
// Only deal owner can upload images
if (deal.user.email !== user.email) return 403
```

---

## 🎨 **USER EXPERIENCE**

### **Form Features**
- ✅ Real-time merchant detection
- ✅ Image preview before upload
- ✅ Tag management (add/remove)
- ✅ Local/Online toggle with conditional city field
- ✅ Date picker for expiration
- ✅ Price calculator (shows discount %)
- ✅ Captcha at bottom
- ✅ Loading states
- ✅ Toast notifications

### **Success Flow**
1. User fills form
2. Completes captcha
3. Submits → Server action
4. Deal created (PENDING status)
5. Images uploaded (if any)
6. Toast: "Deal submitted successfully!"
7. Redirect to deal detail page

### **Error Handling**
- Form validation errors inline
- Rate limit error with reset time
- Captcha failure
- Upload errors
- Network errors

---

## 📁 **FILES CREATED**

### **Database**
```
prisma/schema.prisma (updated)
  - Added Merchant model
  - Added DealImage model
  - Updated Deal model
```

### **Libraries**
```
lib/merchants/detect.ts           ← Auto-detect merchant from URL
lib/storage/images.ts              ← Supabase Storage uploads
lib/rate-limit/deal-submission.ts ← Rate limiting logic
lib/validations/submit-deal.ts    ← Zod validation schema
```

### **Server Actions & API**
```
app/actions/submit-deal.ts          ← Main submission action
app/api/upload-deal-images/route.ts ← Image upload endpoint
```

### **Pages**
```
app/[locale]/(main)/submit/page.tsx       ← Submission page
app/[locale]/(main)/deals/[id]/page.tsx   ← Deal detail page
```

### **Components**
```
components/deals/submit-deal-form.tsx ← Complete submission form
```

---

## 🚀 **USAGE**

### **1. Set Up Database**
```bash
# Generate Prisma client with new models
npx prisma generate

# Push schema changes
npx prisma migrate dev --name add-merchants-and-images
```

### **2. Set Up Supabase Storage**
```bash
# Option A: Run initialization script (recommended)
# Create a one-time setup route:
# app/api/setup-storage/route.ts
import { initializeStorageBucket } from '@/lib/storage/images'

export async function GET() {
  await initializeStorageBucket()
  return new Response('Bucket created')
}

# Then visit: http://localhost:3000/api/setup-storage

# Option B: Manual setup in Supabase Dashboard
# 1. Go to Storage
# 2. Create bucket: deal-images
# 3. Make it public
# 4. Set policies if needed
```

### **3. Access Submission Page**
```
# Must be signed in
http://localhost:3000/fr/submit
http://localhost:3000/ar/submit
```

---

## 🧪 **TESTING**

### **Test Merchant Detection**
```typescript
import { detectOrCreateMerchant } from '@/lib/merchants/detect'

const merchant = await detectOrCreateMerchant('https://www.jumia.ma/phones/')
console.log(merchant) // { name: 'Jumia', slug: 'jumia', domain: 'jumia.ma' }
```

### **Test Rate Limiting**
```typescript
import { checkDealSubmissionLimit } from '@/lib/rate-limit/deal-submission'

const result = await checkDealSubmissionLimit(userId, false)
console.log(result.remaining) // 3, 2, 1, 0...
```

### **Test Image Upload**
```bash
# Submit a deal, then:
curl -X POST http://localhost:3000/api/upload-deal-images \
  -H "Authorization: Bearer TOKEN" \
  -F "dealId=deal-id-123" \
  -F "image-0=@/path/to/image1.jpg" \
  -F "image-1=@/path/to/image2.jpg"
```

---

## 📊 **DATABASE QUERIES**

### **Get Deal with All Relations**
```typescript
const deal = await prisma.deal.findUnique({
  where: { id },
  include: {
    user: true,
    category: true,
    merchant: true,
    images: { orderBy: { order: 'asc' } },
    votes: true,
    _count: { select: { comments: true } },
  },
})
```

### **Get User's Submissions**
```typescript
const deals = await prisma.deal.findMany({
  where: { userId },
  orderBy: { createdAt: 'desc' },
  include: { category: true, merchant: true },
})
```

### **Get Pending Deals (Moderation)**
```typescript
const pending = await prisma.deal.findMany({
  where: { status: 'PENDING' },
  include: { user: true, category: true },
  orderBy: { createdAt: 'asc' },
})
```

---

## 🔧 **CUSTOMIZATION**

### **Change Rate Limits**
```typescript
// lib/rate-limit/deal-submission.ts
const NORMAL_USER_LIMIT = 3  // Change to 5
const NEW_USER_LIMIT = 1     // Change to 2
const WINDOW_MS = 60 * 60 * 1000  // Change to 2 hours
```

### **Change Image Limits**
```typescript
// lib/storage/images.ts
const MAX_FILE_SIZE = 5 * 1024 * 1024  // Change to 10MB
const MAX_IMAGES = 5  // Change in form validation
```

### **Add More Merchants**
```typescript
// lib/merchants/detect.ts
export const POPULAR_MERCHANTS = [
  { domain: 'example.ma', name: 'Example' },
  // Add more...
]
```

### **Customize Moderation**
```typescript
// app/actions/submit-deal.ts
status: 'APPROVED', // Auto-approve for trusted users
// or
status: 'PENDING',  // Manual moderation (default)
```

---

## 🐛 **TROUBLESHOOTING**

### **"Bucket not found" error**
```bash
# Initialize storage bucket
# Visit: /api/setup-storage
# Or create manually in Supabase Dashboard
```

### **Rate limit not working**
```bash
# Check Redis connection
echo $REDIS_URL

# Test Redis
curl $REDIS_URL/ping
```

### **Images not uploading**
```typescript
// Check bucket permissions
// Ensure bucket is public
// Verify SUPABASE_SERVICE_ROLE_KEY is set
```

### **Merchant not auto-detected**
```typescript
// Check URL format
const url = 'https://www.example.com/product'  // ✓ Valid
const url = 'example.com/product'              // ✗ Invalid (missing https://)

// Check domain extraction
import { extractDomain } from '@/lib/merchants/detect'
console.log(extractDomain(url))
```

---

## ✨ **FEATURES TO ADD NEXT**

### **Short-term**
- [ ] Draft saving (autosave)
- [ ] Image cropping/editing
- [ ] URL preview (fetch og:image, title, description)
- [ ] Duplicate detection
- [ ] Merchant logo upload
- [ ] Template selection (common categories)

### **Long-term**
- [ ] Bulk import (CSV)
- [ ] API for submissions
- [ ] Mobile app
- [ ] Browser extension
- [ ] Price tracking (save deal, notify on price drop)
- [ ] Affiliate link integration
- [ ] Revenue sharing for top contributors

---

## 📈 **ANALYTICS**

Track important metrics:

```typescript
// Submissions per day
const submissions = await prisma.deal.groupBy({
  by: ['createdAt'],
  _count: true,
  where: {
    createdAt: { gte: new Date('2024-01-01') }
  }
})

// Top merchants
const topMerchants = await prisma.deal.groupBy({
  by: ['merchantId'],
  _count: true,
  orderBy: { _count: { merchantId: 'desc' } },
  take: 10,
})

// Approval rate
const total = await prisma.deal.count()
const approved = await prisma.deal.count({ where: { status: 'APPROVED' } })
const rate = (approved / total) * 100
```

---

## 🎯 **PRODUCTION CHECKLIST**

Before deploying:
- [ ] Set up Supabase Storage bucket
- [ ] Configure Redis for rate limiting
- [ ] Test image uploads
- [ ] Test rate limiting
- [ ] Verify Turnstile keys
- [ ] Set up moderation workflow
- [ ] Add monitoring (submissions, uploads, errors)
- [ ] Set up email notifications for moderators
- [ ] Add backup for uploaded images
- [ ] Document moderation guidelines

---

**Everything is ready to use!** Users can now submit deals with all the features you requested. 🎉

For questions or issues, see the main documentation files.

