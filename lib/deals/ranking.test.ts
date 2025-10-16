/**
 * Unit tests for ranking utilities
 * Run with: npm test (after adding test script)
 */

import { describe, it, expect } from '@jest/globals'
import {
  calculateHotScore,
  getTemperatureTier,
  getTemperatureColor,
  calculateDiscount,
  getVoteCounts,
  sortByHot,
  sortByNew,
} from './ranking'

describe('calculateHotScore', () => {
  it('should return higher score for more upvotes', () => {
    const date = new Date()
    const score1 = calculateHotScore(10, 0, date)
    const score2 = calculateHotScore(100, 0, date)
    expect(score2).toBeGreaterThan(score1)
  })

  it('should decrease score for older deals', () => {
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 3600000)
    const oneDayAgo = new Date(now.getTime() - 86400000)
    
    const scoreNow = calculateHotScore(10, 0, now)
    const scoreOld = calculateHotScore(10, 0, oneDayAgo)
    
    expect(scoreNow).toBeGreaterThan(scoreOld)
  })

  it('should handle negative scores (more downvotes)', () => {
    const date = new Date()
    const score = calculateHotScore(5, 20, date)
    expect(score).toBeLessThan(0)
  })

  it('should handle zero votes', () => {
    const date = new Date()
    const score = calculateHotScore(0, 0, date)
    expect(score).toBeDefined()
    expect(typeof score).toBe('number')
  })
})

describe('getTemperatureTier', () => {
  it('should return correct tier for temperature ranges', () => {
    expect(getTemperatureTier(0)).toBe('cold')
    expect(getTemperatureTier(50)).toBe('warm')
    expect(getTemperatureTier(100)).toBe('hot')
    expect(getTemperatureTier(200)).toBe('fire')
    expect(getTemperatureTier(500)).toBe('fire')
  })

  it('should handle edge cases', () => {
    expect(getTemperatureTier(49)).toBe('cold')
    expect(getTemperatureTier(50)).toBe('warm')
    expect(getTemperatureTier(99)).toBe('warm')
    expect(getTemperatureTier(100)).toBe('hot')
    expect(getTemperatureTier(199)).toBe('hot')
    expect(getTemperatureTier(200)).toBe('fire')
  })
})

describe('getTemperatureColor', () => {
  it('should return appropriate Tailwind color classes', () => {
    expect(getTemperatureColor(0)).toBe('text-blue-400')
    expect(getTemperatureColor(50)).toBe('text-yellow-500')
    expect(getTemperatureColor(100)).toBe('text-orange-500')
    expect(getTemperatureColor(200)).toBe('text-red-600')
  })

  it('should handle negative temperatures', () => {
    expect(getTemperatureColor(-10)).toBe('text-gray-400')
  })
})

describe('calculateDiscount', () => {
  it('should calculate correct discount percentage', () => {
    expect(calculateDiscount(100, 80)).toBe(20)
    expect(calculateDiscount(200, 100)).toBe(50)
    expect(calculateDiscount(150, 120)).toBe(20)
  })

  it('should return 0 for no discount', () => {
    expect(calculateDiscount(100, 100)).toBe(0)
    expect(calculateDiscount(100, 110)).toBe(0)
  })

  it('should handle null/undefined values', () => {
    expect(calculateDiscount(null, 80)).toBe(0)
    expect(calculateDiscount(100, null)).toBe(0)
    expect(calculateDiscount(null, null)).toBe(0)
  })
})

describe('getVoteCounts', () => {
  it('should count upvotes and downvotes correctly', () => {
    const votes = [
      { type: 'UP' as const, id: '1', dealId: 'd1', userId: 'u1', createdAt: new Date() },
      { type: 'UP' as const, id: '2', dealId: 'd1', userId: 'u2', createdAt: new Date() },
      { type: 'DOWN' as const, id: '3', dealId: 'd1', userId: 'u3', createdAt: new Date() },
    ]
    
    const counts = getVoteCounts(votes)
    expect(counts.upvotes).toBe(2)
    expect(counts.downvotes).toBe(1)
    expect(counts.score).toBe(1)
  })

  it('should handle empty votes array', () => {
    const counts = getVoteCounts([])
    expect(counts.upvotes).toBe(0)
    expect(counts.downvotes).toBe(0)
    expect(counts.score).toBe(0)
  })
})

describe('sortByHot', () => {
  it('should sort deals by temperature descending', () => {
    const deals = [
      { temperature: 50 } as any,
      { temperature: 200 } as any,
      { temperature: 100 } as any,
    ]
    
    const sorted = sortByHot(deals)
    expect(sorted[0].temperature).toBe(200)
    expect(sorted[1].temperature).toBe(100)
    expect(sorted[2].temperature).toBe(50)
  })

  it('should not mutate original array', () => {
    const deals = [
      { temperature: 50 } as any,
      { temperature: 100 } as any,
    ]
    
    const sorted = sortByHot(deals)
    expect(deals[0].temperature).toBe(50)
    expect(sorted[0].temperature).toBe(100)
  })
})

describe('sortByNew', () => {
  it('should sort deals by creation date descending', () => {
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 3600000)
    const oneDayAgo = new Date(now.getTime() - 86400000)
    
    const deals = [
      { createdAt: oneDayAgo } as any,
      { createdAt: now } as any,
      { createdAt: oneHourAgo } as any,
    ]
    
    const sorted = sortByNew(deals)
    expect(sorted[0].createdAt).toBe(now)
    expect(sorted[1].createdAt).toBe(oneHourAgo)
    expect(sorted[2].createdAt).toBe(oneDayAgo)
  })
})

