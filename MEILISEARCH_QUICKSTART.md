# 🔍 Meilisearch - Quick Start

## **TL;DR**

Instant search with filters, auto-sync, and alerts.

---

## **Setup (3 steps)**

### **1. Start Meilisearch**
```bash
docker run -d -p 7700:7700 getmeili/meilisearch:latest
```

### **2. Configure**
```bash
# .env.local
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_KEY=your_master_key
```

### **3. Reindex**
```bash
npm run reindex
```

---

## **Usage**

### **Search Page**
```
http://localhost:3000/fr/search
```

### **Search with Filters**
```
/search?q=iPhone&category=Electronics&maxPrice=8000
```

### **Create Alert**
Click "Create Alert" button on search page → Pre-filled with query + filters

---

## **Auto-Sync**

Automatically syncs deals:
- **Create** → Index
- **Update** → Update
- **Delete** → Remove

No manual sync needed!

---

## **API**

```typescript
// GET /api/search
const response = await fetch('/api/search?q=iPhone&category=Electronics')
const { hits } = await response.json()
```

---

## **Filters**

- Category (dropdown)
- Merchant (dropdown)
- Local/Online (toggle)
- Price range (min/max)
- Hide expired (checkbox)

---

## **Performance**

- **Search:** 10-50ms
- **With filters:** 15-80ms
- **Index size:** 1-2KB per deal

---

## **Troubleshooting**

**No results?**
```bash
npm run reindex
```

**Connection error?**
```bash
# Check Meilisearch is running
curl http://localhost:7700/health
```

**Sync not working?**
```bash
# Check env variable
echo $MEILISEARCH_HOST
```

---

**That's it!** See `MEILISEARCH_FEATURE.md` for full docs.

