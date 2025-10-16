# 🗳️ Voting System - Quick Start

## **TL;DR**

Users can upvote/downvote deals. System calculates "temperature" (0-500°) using Wilson score + Reddit algorithm. Cached in Redis. 10 votes/minute limit.

---

## **Usage**

### **Add Voting to Any Component**

```tsx
import { VoteButtons } from '@/components/deals/vote-buttons'

<VoteButtons
  dealId={deal.id}
  initialTemperature={450}
  initialVoteScore={25}      // ups - downs
  initialUps={30}
  initialDowns={5}
  variant="compact"           // or "default"
  locale="fr"                 // or "ar"
/>
```

### **Get Vote Data**

```typescript
// In server component
const votes = await prisma.vote.findMany({
  where: { dealId },
})

const ups = votes.filter(v => v.type === 'UP').length
const downs = votes.filter(v => v.type === 'DOWN').length
const score = ups - downs
```

---

## **Temperature Formula**

```typescript
temperature = (40% quality + 60% trending) * 500

quality = wilson(ups, downs)        // 0-1
trending = hotScore(score, age)     // normalized to 0-1
```

**Example:**
- 30 ups, 5 downs, created today → ~400° 🔥🔥
- 5 ups, 30 downs, created today → ~50° ❄️
- 30 ups, 5 downs, created 1 week ago → ~300° 🔥

---

## **Vote API**

### **POST /api/deals/[id]/vote**

```bash
curl -X POST /api/deals/DEAL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"type":"UP"}'   # or "DOWN"
```

**Response:**
```json
{
  "temperature": 450,
  "voteScore": 25,
  "ups": 30,
  "downs": 5,
  "userVote": "UP"
}
```

**Vote Logic:**
- No existing vote → Create
- Same type → Delete (toggle off)
- Different type → Update

---

## **Rate Limiting**

**10 votes per minute per user**

Enforced via Redis. 429 error when exceeded.

---

## **Redis Keys**

```
deal:{id}:temp       → Temperature (5min TTL)
deal:{id}:votes      → Vote counts (5min TTL)
vote-limit:{userId}  → Rate limit (1min TTL)
```

---

## **Temperature Scale**

```
🔥🔥🔥  400-500°   Extremely hot
🔥🔥    300-399°   Very hot
🔥      200-299°   Hot
♨️      100-199°   Warm
🌡️      50-99°    Mild
❄️      0-49°     Cold
```

---

## **Optimistic Updates**

User clicks → Instant UI update → API call → Server confirmation

If API fails → Revert UI + show error toast

---

## **Files**

```
lib/ranking.ts                        ← Algorithms
lib/rate-limit/vote.ts                ← Rate limiting
lib/redis/cache.ts                    ← Caching
app/api/deals/[id]/vote/route.ts      ← Vote API
components/deals/vote-buttons.tsx     ← UI component
hooks/use-vote.ts                     ← React hook
```

---

## **Testing**

```bash
# Test vote API
curl -X POST http://localhost:3000/api/deals/DEAL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"type":"UP"}'

# Test rate limit (send 11 votes rapidly)
for i in {1..11}; do curl -X POST ...; done
```

---

**That's it!** Voting is fully integrated and ready to use. 🎉

