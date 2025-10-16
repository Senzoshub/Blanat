/**
 * Vote statistics helper for deals
 */

import { prisma } from '@/lib/prisma'

export interface VoteStats {
  up: number
  down: number
}

export async function getVoteStats(dealIds: string[]): Promise<Record<string, VoteStats>> {
  if (dealIds.length === 0) return {}
  
  const votes = await prisma.vote.groupBy({
    by: ['dealId', 'type'],
    where: {
      dealId: { in: dealIds }
    },
    _count: {
      type: true
    }
  })

  const stats: Record<string, VoteStats> = {}
  
  // Initialize all deals with 0 votes
  dealIds.forEach(id => {
    stats[id] = { up: 0, down: 0 }
  })

  // Count votes by type
  votes.forEach(vote => {
    const dealId = vote.dealId
    const count = vote._count.type
    
    if (!stats[dealId]) {
      stats[dealId] = { up: 0, down: 0 }
    }
    
    if (vote.type === 'UP') {
      stats[dealId].up = count
    } else if (vote.type === 'DOWN') {
      stats[dealId].down = count
    }
  })

  return stats
}

export async function getVoteStatsForDeal(dealId: string): Promise<VoteStats> {
  const stats = await getVoteStats([dealId])
  return stats[dealId] || { up: 0, down: 0 }
}
