/**
 * Rate limiting utilities
 * Uses Upstash Redis if available, otherwise in-memory (dev only)
 */

// In-memory store for development (not suitable for production with multiple instances)
const inMemoryStore = new Map<string, { count: number; resetAt: number }>()

type RateLimitResult = {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

/**
 * Check rate limit for a key
 * @param key - Unique identifier (e.g., userId, IP)
 * @param limit - Max requests per window
 * @param windowSeconds - Time window in seconds
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = Date.now()
  const resetAt = now + windowSeconds * 1000

  // Try Upstash Redis first
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const { Redis } = await import('@upstash/redis')
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })

      const redisKey = `rate-limit:${key}`
      const current = await redis.incr(redisKey)

      // Set expiry on first request
      if (current === 1) {
        await redis.expire(redisKey, windowSeconds)
      }

      const ttl = await redis.ttl(redisKey)
      const reset = now + (ttl > 0 ? ttl * 1000 : windowSeconds * 1000)

      return {
        success: current <= limit,
        limit,
        remaining: Math.max(0, limit - current),
        reset,
      }
    } catch (err) {
      console.error('Redis rate limit error:', err)
      // Fall back to in-memory
    }
  }

  // In-memory fallback (development only)
  const record = inMemoryStore.get(key)

  if (!record || now >= record.resetAt) {
    // New window
    inMemoryStore.set(key, { count: 1, resetAt })
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: resetAt,
    }
  }

  // Within window
  record.count++
  const success = record.count <= limit

  return {
    success,
    limit,
    remaining: Math.max(0, limit - record.count),
    reset: record.resetAt,
  }
}

/**
 * Clean up expired in-memory records (call periodically)
 */
export function cleanupInMemoryStore() {
  const now = Date.now()
  for (const [key, record] of inMemoryStore.entries()) {
    if (now >= record.resetAt) {
      inMemoryStore.delete(key)
    }
  }
}

// Auto-cleanup every 5 minutes in development
if (process.env.NODE_ENV === 'development') {
  setInterval(cleanupInMemoryStore, 5 * 60 * 1000)
}

