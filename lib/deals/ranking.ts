/**
 * Deal ranking and sorting utilities
 */

import type { Deal, Vote } from '@prisma/client'

export interface DealWithVotes extends Deal {
  votes: Vote[]
}

/**
 * Calculate hot score (Reddit-style algorithm)
 * Higher score = hotter deal
 */
export function calculateHotScore(
  upvotes: number,
  downvotes: number,
  createdAt: Date
): number {
  const score = upvotes - downvotes
  const order = Math.log10(Math.max(Math.abs(score), 1))
  const sign = score > 0 ? 1 : score < 0 ? -1 : 0
  
  // Time decay: older deals lose heat
  const now = new Date().getTime()
  const ageInHours = (now - createdAt.getTime()) / (1000 * 60 * 60)
  const timeFactor = Math.pow(ageInHours + 2, 1.5)
  
  const hotScore = (sign * order * 10000) / timeFactor
  
  return Math.round(hotScore)
}

/**
 * Get temperature tier (for visual display)
 */
export function getTemperatureTier(temperature: number): 'cold' | 'warm' | 'hot' | 'fire' {
  if (temperature >= 200) return 'fire'
  if (temperature >= 100) return 'hot'
  if (temperature >= 50) return 'warm'
  return 'cold'
}

/**
 * Get temperature color (Tailwind class)
 */
export function getTemperatureColor(temperature: number): string {
  if (temperature >= 200) return 'text-red-600'
  if (temperature >= 100) return 'text-orange-500'
  if (temperature >= 50) return 'text-yellow-500'
  if (temperature >= 0) return 'text-blue-400'
  return 'text-gray-400'
}

/**
 * Get temperature emoji
 */
export function getTemperatureEmoji(temperature: number): string {
  if (temperature >= 200) return '🔥🔥🔥'
  if (temperature >= 100) return '🔥🔥'
  if (temperature >= 50) return '🔥'
  if (temperature >= 0) return '👍'
  return '❄️'
}

/**
 * Calculate discount percentage
 */
export function calculateDiscount(originalPrice?: number | null, currentPrice?: number | null): number {
  if (!originalPrice || !currentPrice || originalPrice <= currentPrice) return 0
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
}

/**
 * Format time ago (simplified - use date-fns in production)
 */
export function getTimeAgo(date: Date, locale: 'fr' | 'ar' = 'fr'): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (locale === 'ar') {
    if (diffMins < 1) return 'الآن'
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`
    if (diffHours < 24) return `منذ ${diffHours} ساعة`
    return `منذ ${diffDays} يوم`
  }
  
  if (diffMins < 1) return 'maintenant'
  if (diffMins < 60) return `il y a ${diffMins}min`
  if (diffHours < 24) return `il y a ${diffHours}h`
  return `il y a ${diffDays}j`
}

/**
 * Format price with currency
 */
export function formatPrice(price: number, currency: string = 'MAD'): string {
  return `${price.toFixed(2)} ${currency}`
}

/**
 * Sort deals by hot score (descending)
 */
export function sortByHot(deals: DealWithVotes[]): DealWithVotes[] {
  return [...deals].sort((a, b) => b.temperature - a.temperature)
}

/**
 * Sort deals by creation date (descending - newest first)
 */
export function sortByNew(deals: DealWithVotes[]): DealWithVotes[] {
  return [...deals].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
}

/**
 * Get vote counts from votes array
 */
export function getVoteCounts(votes: Vote[]): { upvotes: number; downvotes: number; score: number } {
  const upvotes = votes.filter(v => v.type === 'UP').length
  const downvotes = votes.filter(v => v.type === 'DOWN').length
  return {
    upvotes,
    downvotes,
    score: upvotes - downvotes
  }
}

