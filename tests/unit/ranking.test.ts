import { describe, it, expect } from 'vitest'
import { wilson, hotScore, temperature, getVoteCounts, computeScores } from '@/lib/ranking'

describe('ranking.ts', () => {
  describe('wilson', () => {
    it('should return 0 for no votes', () => {
      expect(wilson(0, 0)).toBe(0)
    })

    it('should return positive score for upvotes', () => {
      const score = wilson(10, 0)
      expect(score).toBeGreaterThan(0)
    })

    it('should return lower score with downvotes', () => {
      const withDownvotes = wilson(10, 5)
      const withoutDownvotes = wilson(10, 0)
      expect(withDownvotes).toBeLessThan(withoutDownvotes)
    })

    it('should handle 100% upvotes', () => {
      const score = wilson(100, 0)
      expect(score).toBeGreaterThan(0)
      expect(score).toBeLessThanOrEqual(1)
    })

    it('should handle 50/50 votes', () => {
      const score = wilson(50, 50)
      expect(score).toBeGreaterThanOrEqual(0)
      expect(score).toBeLessThanOrEqual(0.5)
    })
  })

  describe('hotScore', () => {
    it('should return 0 for no votes', () => {
      const now = new Date()
      expect(hotScore(0, 0, now)).toBe(0)
    })

    it('should decay over time', () => {
      const now = new Date()
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)

      const scoreNow = hotScore(10, 0, now)
      const scoreOneHour = hotScore(10, 0, oneHourAgo)
      const scoreOneDay = hotScore(10, 0, oneDayAgo)

      expect(scoreNow).toBeGreaterThan(scoreOneHour)
      expect(scoreOneHour).toBeGreaterThan(scoreOneDay)
    })

    it('should increase with more upvotes', () => {
      const now = new Date()
      const score10 = hotScore(10, 0, now)
      const score20 = hotScore(20, 0, now)

      expect(score20).toBeGreaterThan(score10)
    })

    it('should decrease with downvotes', () => {
      const now = new Date()
      const noDownvotes = hotScore(10, 0, now)
      const withDownvotes = hotScore(10, 5, now)

      expect(withDownvotes).toBeLessThan(noDownvotes)
    })
  })

  describe('temperature', () => {
    it('should return 0 for no votes', () => {
      expect(temperature(0, 0)).toBe(0)
    })

    it('should return value between 0 and 500', () => {
      const temp = temperature(100, 0)
      expect(temp).toBeGreaterThanOrEqual(0)
      expect(temp).toBeLessThanOrEqual(500)
    })

    it('should increase with net positive votes', () => {
      const temp10 = temperature(10, 0)
      const temp20 = temperature(20, 0)

      expect(temp20).toBeGreaterThan(temp10)
    })

    it('should decrease with downvotes', () => {
      const noDownvotes = temperature(10, 0)
      const withDownvotes = temperature(10, 5)

      expect(withDownvotes).toBeLessThan(noDownvotes)
    })

    it('should handle negative net votes', () => {
      const temp = temperature(0, 10)
      expect(temp).toBe(0) // Should be clamped to 0
    })
  })

  describe('getVoteCounts', () => {
    it('should count upvotes and downvotes', () => {
      const votes = [
        { delta: 1 },
        { delta: 1 },
        { delta: -1 },
        { delta: 1 },
      ]

      const { ups, downs } = getVoteCounts(votes)
      expect(ups).toBe(3)
      expect(downs).toBe(1)
    })

    it('should handle empty votes', () => {
      const { ups, downs } = getVoteCounts([])
      expect(ups).toBe(0)
      expect(downs).toBe(0)
    })

    it('should handle only upvotes', () => {
      const votes = [{ delta: 1 }, { delta: 1 }, { delta: 1 }]
      const { ups, downs } = getVoteCounts(votes)
      expect(ups).toBe(3)
      expect(downs).toBe(0)
    })

    it('should handle only downvotes', () => {
      const votes = [{ delta: -1 }, { delta: -1 }]
      const { ups, downs } = getVoteCounts(votes)
      expect(ups).toBe(0)
      expect(downs).toBe(2)
    })
  })

  describe('computeScores', () => {
    it('should compute all scores correctly', () => {
      const now = new Date()
      const votes = [
        { delta: 1 },
        { delta: 1 },
        { delta: -1 },
      ]

      const scores = computeScores(votes, now)

      expect(scores).toHaveProperty('hotScore')
      expect(scores).toHaveProperty('temperature')
      expect(scores).toHaveProperty('votesCount')

      expect(scores.votesCount).toBe(3)
      expect(scores.hotScore).toBeGreaterThan(0)
      expect(scores.temperature).toBeGreaterThan(0)
    })

    it('should return zeros for no votes', () => {
      const now = new Date()
      const scores = computeScores([], now)

      expect(scores.hotScore).toBe(0)
      expect(scores.temperature).toBe(0)
      expect(scores.votesCount).toBe(0)
    })
  })
})

