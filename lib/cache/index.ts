/**
 * Simple LRU cache for development
 * TODO: Switch to Redis in production for distributed caching
 */

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

class LRUCache<T = any> {
  private cache = new Map<string, CacheEntry<T>>();
  private maxSize: number;
  private ttlMs: number;

  constructor(maxSize = 100, ttlMinutes = 10) {
    this.maxSize = maxSize;
    this.ttlMs = ttlMinutes * 60 * 1000;
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    // Move to end (most recently used)
    this.cache.delete(key);
    this.cache.set(key, entry);

    return entry.value;
  }

  set(key: string, value: T, customTtlMinutes?: number): void {
    const ttl = customTtlMinutes
      ? customTtlMinutes * 60 * 1000
      : this.ttlMs;

    // Remove oldest if at capacity
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }

    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl,
    });
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  // Invalidate keys matching a pattern
  invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  // Get cache stats
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Global cache instance (in-memory for dev)
// TODO: Replace with Redis in production
export const appCache = new LRUCache(100, 10);

// Helper to generate cache keys
export function cacheKey(...parts: (string | number | boolean | undefined | null)[]): string {
  return parts
    .filter((p) => p !== undefined && p !== null)
    .map((p) => String(p))
    .join(":");
}

// Cached wrapper for async functions
export async function withCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: { ttlMinutes?: number }
): Promise<T> {
  // Try cache first
  const cached = appCache.get(key);
  if (cached !== null) {
    return cached as T;
  }

  // Fetch fresh data
  const data = await fetcher();

  // Store in cache
  appCache.set(key, data, options?.ttlMinutes);

  return data;
}

// Revalidation helpers
export function revalidateDeals() {
  appCache.invalidatePattern("^deals:");
  appCache.invalidatePattern("^deal:");
}

export function revalidateDeal(dealId: string) {
  appCache.delete(cacheKey("deal", dealId));
  appCache.invalidatePattern("^deals:");
}

export function revalidateUser(userId: string) {
  appCache.delete(cacheKey("user", userId));
}

export function revalidateComments(dealId: string) {
  appCache.delete(cacheKey("comments", dealId));
}

