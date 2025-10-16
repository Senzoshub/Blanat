import { HotScoreParams } from '@/types'

/**
 * Calculate hot score using Reddit's hot ranking algorithm
 * Modified for deals context with time decay
 */
export function calculateHotScore({ upvotes, downvotes, createdAt }: HotScoreParams): number {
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
 * Get temperature emoji based on hot score
 */
export function getTemperatureEmoji(temperature: number): string {
  if (temperature >= 100) return '🔥🔥🔥'
  if (temperature >= 50) return '🔥🔥'
  if (temperature >= 20) return '🔥'
  if (temperature >= 0) return '👍'
  return '❄️'
}

/**
 * Get temperature color class
 */
export function getTemperatureColor(temperature: number): string {
  if (temperature >= 100) return 'text-red-600'
  if (temperature >= 50) return 'text-orange-500'
  if (temperature >= 20) return 'text-yellow-500'
  if (temperature >= 0) return 'text-blue-500'
  return 'text-gray-400'
}

