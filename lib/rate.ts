// Rate limiting implementation with memory (dev) and Redis (prod) support

interface RateLimitConfig {
  key: string;
  limit: number;
  windowMs: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// In-memory storage for development
class MemoryRateLimit {
  private store = new Map<string, { count: number; resetTime: number }>();

  async checkLimit(config: RateLimitConfig): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const key = config.key;
    
    // Clean up expired entries
    for (const [k, v] of this.store.entries()) {
      if (v.resetTime < now) {
        this.store.delete(k);
      }
    }

    // Get or create entry
    let entry = this.store.get(key);
    if (!entry || entry.resetTime < now) {
      entry = { count: 0, resetTime: now + config.windowMs };
      this.store.set(key, entry);
    }

    // Check if limit exceeded
    if (entry.count >= config.limit) {
      return {
        allowed: false,
        remaining: 0,
        reset: entry.resetTime,
        retryAfter: Math.ceil((entry.resetTime - now) / 1000)
      };
    }

    // Increment counter
    entry.count++;
    this.store.set(key, entry);

    return {
      allowed: true,
      remaining: config.limit - entry.count,
      reset: entry.resetTime
    };
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key);
  }
}

// Redis storage for production
class RedisRateLimit {
  private client: any;

  constructor() {
    // Lazy load Redis client
    this.initializeRedis();
  }

  private async initializeRedis() {
    try {
      const { Redis } = await import('@upstash/redis');
      this.client = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      });
    } catch (error) {
      console.warn('Redis not available, falling back to memory rate limiting:', error);
      this.client = null;
    }
  }

  async checkLimit(config: RateLimitConfig): Promise<RateLimitResult> {
    if (!this.client) {
      // Fallback to memory if Redis not available
      const memoryLimit = new MemoryRateLimit();
      return memoryLimit.checkLimit(config);
    }

    try {
      const now = Date.now();
      const windowStart = now - config.windowMs;
      const key = `rate_limit:${config.key}`;
      
      // Use Redis pipeline for atomic operations
      const pipeline = this.client.pipeline();
      
      // Remove expired entries
      pipeline.zremrangebyscore(key, 0, windowStart);
      
      // Count current requests in window
      pipeline.zcard(key);
      
      // Add current request
      pipeline.zadd(key, now, `${now}-${Math.random()}`);
      
      // Set expiration
      pipeline.expire(key, Math.ceil(config.windowMs / 1000));
      
      const results = await pipeline.exec();
      const currentCount = results[1][1] as number;
      
      if (currentCount >= config.limit) {
        // Get oldest request to calculate reset time
        const oldestRequests = await this.client.zrange(key, 0, 0, { withScores: true });
        const resetTime = oldestRequests.length > 0 ? oldestRequests[0].score + config.windowMs : now + config.windowMs;
        
        return {
          allowed: false,
          remaining: 0,
          reset: resetTime,
          retryAfter: Math.ceil((resetTime - now) / 1000)
        };
      }

      return {
        allowed: true,
        remaining: config.limit - currentCount - 1,
        reset: now + config.windowMs
      };
    } catch (error) {
      console.error('Redis rate limit error:', error);
      // Fallback to memory
      const memoryLimit = new MemoryRateLimit();
      return memoryLimit.checkLimit(config);
    }
  }

  async reset(key: string): Promise<void> {
    if (!this.client) return;
    
    try {
      await this.client.del(`rate_limit:${key}`);
    } catch (error) {
      console.error('Redis reset error:', error);
    }
  }
}

// Singleton instances
const memoryLimit = new MemoryRateLimit();
const redisLimit = new RedisRateLimit();

/**
 * Main rate limiting function
 */
export async function rateLimit(config: RateLimitConfig): Promise<RateLimitResult> {
  // Use Redis in production, memory in development
  const isProduction = process.env.NODE_ENV === 'production';
  const hasRedisConfig = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
  
  if (isProduction && hasRedisConfig) {
    return redisLimit.checkLimit(config);
  } else {
    return memoryLimit.checkLimit(config);
  }
}

/**
 * Reset rate limit for a key
 */
export async function resetRateLimit(key: string): Promise<void> {
  const isProduction = process.env.NODE_ENV === 'production';
  const hasRedisConfig = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
  
  if (isProduction && hasRedisConfig) {
    return redisLimit.reset(key);
  } else {
    return memoryLimit.reset(key);
  }
}

/**
 * Create rate limit headers for HTTP responses
 */
export function createRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': '1', // Will be overridden by specific limits
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': Math.ceil(result.reset / 1000).toString(),
  };

  if (result.retryAfter) {
    headers['Retry-After'] = result.retryAfter.toString();
  }

  return headers;
}

/**
 * Predefined rate limit configurations
 */
export const RATE_LIMITS = {
  DEALS_CREATE: { limit: 5, windowMs: 60 * 1000 }, // 5 per minute
  COMMENTS_CREATE: { limit: 10, windowMs: 60 * 1000 }, // 10 per minute
  VOTES: { limit: 30, windowMs: 60 * 1000 }, // 30 per minute
  REPORTS: { limit: 5, windowMs: 60 * 1000 }, // 5 per minute
  BOOKMARKS: { limit: 20, windowMs: 60 * 1000 }, // 20 per minute
  ALERTS_CREATE: { limit: 3, windowMs: 60 * 1000 }, // 3 per minute
  AUTH_ATTEMPTS: { limit: 5, windowMs: 15 * 60 * 1000 }, // 5 per 15 minutes
} as const;

/**
 * Helper function to create rate limit key from user ID and action
 */
export function createRateLimitKey(userId: string, action: string): string {
  return `${userId}:${action}`;
}

/**
 * Helper function to create rate limit key from IP and action (for anonymous users)
 */
export function createIPRateLimitKey(ip: string, action: string): string {
  return `ip:${ip}:${action}`;
}
