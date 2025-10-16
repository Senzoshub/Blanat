/**
 * Rate limiting for deal submissions
 */

import { redis } from '@/lib/redis/client'

const NORMAL_USER_LIMIT = 3 // 3 deals per hour
const NEW_USER_LIMIT = 1 // 1 deal per hour for users < 24h old
const WINDOW_MS = 60 * 60 * 1000 // 1 hour

interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

/**
 * Check if user is new (< 24 hours)
 */
export function isNewUser(userCreatedAt: Date): boolean {
  const dayInMs = 24 * 60 * 60 * 1000
  const accountAge = Date.now() - userCreatedAt.getTime()
  return accountAge < dayInMs
}

/**
 * Check deal submission rate limit
 */
export async function checkDealSubmissionLimit(
  userId: string,
  isNewAccount: boolean
): Promise<RateLimitResult> {
  const limit = isNewAccount ? NEW_USER_LIMIT : NORMAL_USER_LIMIT
  const key = `deal-submit:${userId}`
  
  try {
    // Get current count
    const count = await redis.get(key) as number | null
    const currentCount = count || 0

    if (currentCount >= limit) {
      // Get TTL for reset time
      const ttl = await redis.ttl(key)
      const resetTime = Date.now() + (ttl * 1000)
      
      return {
        success: false,
        limit,
        remaining: 0,
        reset: resetTime,
      }
    }

    // Increment counter
    const newCount = await redis.incr(key)
    
    // Set expiry on first increment
    if (newCount === 1) {
      await redis.expire(key, Math.floor(WINDOW_MS / 1000))
    }

    const ttl = await redis.ttl(key)
    const resetTime = Date.now() + (ttl * 1000)

    return {
      success: true,
      limit,
      remaining: limit - newCount,
      reset: resetTime,
    }
  } catch (error) {
    console.error('Rate limit check failed:', error)
    // Fail open - allow the request
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: Date.now() + WINDOW_MS,
    }
  }
}

/**
 * Get remaining submissions for user
 */
export async function getRemainingSubmissions(
  userId: string,
  isNewAccount: boolean
): Promise<{ remaining: number; resetAt: Date }> {
  const limit = isNewAccount ? NEW_USER_LIMIT : NORMAL_USER_LIMIT
  const key = `deal-submit:${userId}`
  
  try {
    const count = await redis.get(key) as number | null
    const currentCount = count || 0
    const remaining = Math.max(0, limit - currentCount)
    
    const ttl = await redis.ttl(key)
    const resetAt = new Date(Date.now() + (ttl * 1000))
    
    return { remaining, resetAt }
  } catch {
    return {
      remaining: limit,
      resetAt: new Date(Date.now() + WINDOW_MS),
    }
  }
}

