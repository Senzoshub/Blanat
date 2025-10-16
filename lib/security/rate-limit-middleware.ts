/**
 * Rate limiting middleware for API routes
 * 
 * Uses Upstash Redis if available, otherwise falls back to in-memory store
 */

import { NextRequest, NextResponse } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// In-memory store for development
class InMemoryRateLimiter {
  private requests: Map<string, { count: number; resetAt: number }> = new Map();

  async limit(key: string, maxRequests: number, windowMs: number): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
  }> {
    const now = Date.now();
    const entry = this.requests.get(key);

    // Clean up expired entries
    if (entry && entry.resetAt < now) {
      this.requests.delete(key);
    }

    const current = this.requests.get(key);

    if (!current) {
      // First request in window
      this.requests.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });

      return {
        success: true,
        limit: maxRequests,
        remaining: maxRequests - 1,
        reset: now + windowMs,
      };
    }

    // Check if limit exceeded
    if (current.count >= maxRequests) {
      return {
        success: false,
        limit: maxRequests,
        remaining: 0,
        reset: current.resetAt,
      };
    }

    // Increment counter
    current.count++;

    return {
      success: true,
      limit: maxRequests,
      remaining: maxRequests - current.count,
      reset: current.resetAt,
    };
  }

  // Cleanup old entries periodically
  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.requests.entries()) {
      if (entry.resetAt < now) {
        this.requests.delete(key);
      }
    }
  }
}

// Global in-memory limiter instance
const inMemoryLimiter = new InMemoryRateLimiter();

// Cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => inMemoryLimiter.cleanup(), 5 * 60 * 1000);
}

// Upstash Redis rate limiter (if configured)
let upstashLimiter: Ratelimit | null = null;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  try {
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });

    upstashLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, '1 m'), // Default: 10 req/min
      analytics: true,
      prefix: 'marodeals:ratelimit',
    });

    console.log('[RateLimit] Using Upstash Redis');
  } catch (error) {
    console.error('[RateLimit] Failed to initialize Upstash:', error);
  }
} else {
  console.log('[RateLimit] Using in-memory rate limiter (dev mode)');
}

/**
 * Rate limit configuration per endpoint
 */
export const rateLimitConfig = {
  // Auth endpoints
  'auth:signin': { requests: 5, window: 60 * 1000 }, // 5/min
  'auth:signup': { requests: 3, window: 60 * 1000 }, // 3/min
  
  // Deal endpoints
  'deals:create': { requests: 3, window: 60 * 60 * 1000 }, // 3/hour
  'deals:vote': { requests: 10, window: 60 * 1000 }, // 10/min
  
  // Comment endpoints
  'comments:create': { requests: 5, window: 60 * 1000 }, // 5/min
  'comments:flag': { requests: 3, window: 60 * 1000 }, // 3/min
  
  // Search
  'search:query': { requests: 30, window: 60 * 1000 }, // 30/min
  
  // Admin
  'admin:bulk': { requests: 10, window: 60 * 1000 }, // 10/min
  
  // Default
  'default': { requests: 60, window: 60 * 1000 }, // 60/min
} as const;

/**
 * Get client identifier (userId or IP)
 */
export function getClientIdentifier(request: NextRequest, userId?: string): string {
  if (userId) {
    return `user:${userId}`;
  }

  // Try to get IP from headers
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIP || 'unknown';

  return `ip:${ip}`;
}

/**
 * Apply rate limiting to a request
 */
export async function rateLimit(
  request: NextRequest,
  endpoint: keyof typeof rateLimitConfig,
  userId?: string
): Promise<{
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  headers: Record<string, string>;
}> {
  const config = rateLimitConfig[endpoint] || rateLimitConfig.default;
  const identifier = getClientIdentifier(request, userId);
  const key = `${endpoint}:${identifier}`;

  let result: { success: boolean; limit: number; remaining: number; reset: number };

  if (upstashLimiter) {
    // Use Upstash Redis
    try {
      const { success, limit, remaining, reset } = await upstashLimiter.limit(key);
      result = { success, limit, remaining, reset };
    } catch (error) {
      console.error('[RateLimit] Upstash error:', error);
      // Fall back to in-memory on error
      result = await inMemoryLimiter.limit(key, config.requests, config.window);
    }
  } else {
    // Use in-memory limiter
    result = await inMemoryLimiter.limit(key, config.requests, config.window);
  }

  // Generate headers
  const headers = {
    'X-RateLimit-Limit': result.limit.toString(),
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': new Date(result.reset).toISOString(),
  };

  return {
    ...result,
    headers,
  };
}

/**
 * Rate limit middleware wrapper
 */
export function withRateLimit(
  endpoint: keyof typeof rateLimitConfig,
  handler: (request: NextRequest) => Promise<Response>
) {
  return async (request: NextRequest): Promise<Response> => {
    // Get user ID if authenticated (you can extract from session)
    const userId = undefined; // TODO: Extract from session if needed

    const { success, headers } = await rateLimit(request, endpoint, userId);

    if (!success) {
      return NextResponse.json(
        { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
        {
          status: 429,
          headers: {
            ...headers,
            'Retry-After': Math.ceil((parseInt(headers['X-RateLimit-Reset']) - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    // Call handler
    const response = await handler(request);

    // Add rate limit headers to response
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  };
}

/**
 * Check rate limit without blocking (for manual handling)
 */
export async function checkRateLimit(
  request: NextRequest,
  endpoint: keyof typeof rateLimitConfig,
  userId?: string
): Promise<{ allowed: boolean; headers: Record<string, string> }> {
  const { success, headers } = await rateLimit(request, endpoint, userId);

  return {
    allowed: success,
    headers,
  };
}

