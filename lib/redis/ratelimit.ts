import { Ratelimit } from '@upstash/ratelimit'
import { redis } from './client'

// Rate limit for deal submissions
export const dealSubmitRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '1 h'), // 3 deals per hour
  analytics: true,
  prefix: '@upstash/ratelimit/deal-submit',
})

// Rate limit for votes
export const voteRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, '1 m'), // 30 votes per minute
  analytics: true,
  prefix: '@upstash/ratelimit/vote',
})

// Rate limit for comments
export const commentRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '5 m'), // 10 comments per 5 minutes
  analytics: true,
  prefix: '@upstash/ratelimit/comment',
})

// Rate limit for API endpoints
export const apiRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(60, '1 m'), // 60 requests per minute
  analytics: true,
  prefix: '@upstash/ratelimit/api',
})

