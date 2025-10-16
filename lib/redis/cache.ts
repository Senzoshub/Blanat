/**
 * Redis caching utilities for deals
 */

import { redis } from './client'

const DEAL_TEMPERATURE_KEY = (dealId: string) => `deal:${dealId}:temp`
const DEAL_VOTES_KEY = (dealId: string) => `deal:${dealId}:votes`
const HOT_DEALS_KEY = 'deals:hot'

const CACHE_TTL = 300 // 5 minutes

/**
 * Cache deal temperature in Redis
 */
export async function setDealTemperature(dealId: string, temperature: number): Promise<void> {
  try {
    await redis.set(DEAL_TEMPERATURE_KEY(dealId), temperature, {
      ex: CACHE_TTL,
    })
  } catch (error) {
    console.error('Failed to cache deal temperature:', error)
  }
}

/**
 * Get cached deal temperature from Redis
 */
export async function getDealTemperature(dealId: string): Promise<number | null> {
  try {
    const temp = await redis.get(DEAL_TEMPERATURE_KEY(dealId)) as number | null
    return temp
  } catch (error) {
    console.error('Failed to get cached deal temperature:', error)
    return null
  }
}

/**
 * Cache deal vote counts
 */
export async function setDealVotes(
  dealId: string,
  votes: { ups: number; downs: number }
): Promise<void> {
  try {
    await redis.set(DEAL_VOTES_KEY(dealId), JSON.stringify(votes), {
      ex: CACHE_TTL,
    })
  } catch (error) {
    console.error('Failed to cache deal votes:', error)
  }
}

/**
 * Get cached deal votes
 */
export async function getDealVotes(
  dealId: string
): Promise<{ ups: number; downs: number } | null> {
  try {
    const votesStr = await redis.get(DEAL_VOTES_KEY(dealId)) as string | null
    if (!votesStr) return null
    return JSON.parse(votesStr)
  } catch (error) {
    console.error('Failed to get cached deal votes:', error)
    return null
  }
}

/**
 * Invalidate deal cache
 */
export async function invalidateDealCache(dealId: string): Promise<void> {
  try {
    await redis.del(DEAL_TEMPERATURE_KEY(dealId))
    await redis.del(DEAL_VOTES_KEY(dealId))
  } catch (error) {
    console.error('Failed to invalidate deal cache:', error)
  }
}

/**
 * Invalidate hot deals list cache
 */
export async function invalidateHotDealsCache(): Promise<void> {
  try {
    await redis.del(HOT_DEALS_KEY)
  } catch (error) {
    console.error('Failed to invalidate hot deals cache:', error)
  }
}
