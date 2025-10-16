/**
 * Rate limiting for voting
 */

import { redis } from '@/lib/redis/client'

const VOTE_LIMIT = 10 // 10 votes per minute
const WINDOW_SECONDS = 60 // 1 minute

interface VoteRateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

/**
 * Check vote rate limit (10 votes per minute)
 */
export async function checkVoteRateLimit(userId: string): Promise<VoteRateLimitResult> {
  const key = `vote-limit:${userId}`
  
  try {
    // Get current count
    const count = await redis.get(key) as number | null
    const currentCount = count || 0

    if (currentCount >= VOTE_LIMIT) {
      // Get TTL for reset time
      const ttl = await redis.ttl(key)
      const resetTime = Date.now() + (ttl * 1000)
      
      return {
        success: false,
        limit: VOTE_LIMIT,
        remaining: 0,
        reset: resetTime,
      }
    }

    // Increment counter
    const newCount = await redis.incr(key)
    
    // Set expiry on first increment
    if (newCount === 1) {
      await redis.expire(key, WINDOW_SECONDS)
    }

    const ttl = await redis.ttl(key)
    const resetTime = Date.now() + (ttl * 1000)

    return {
      success: true,
      limit: VOTE_LIMIT,
      remaining: VOTE_LIMIT - newCount,
      reset: resetTime,
    }
  } catch (error) {
    console.error('Vote rate limit check failed:', error)
    // Fail open - allow the vote
    return {
      success: true,
      limit: VOTE_LIMIT,
      remaining: VOTE_LIMIT - 1,
      reset: Date.now() + (WINDOW_SECONDS * 1000),
    }
  }
}

