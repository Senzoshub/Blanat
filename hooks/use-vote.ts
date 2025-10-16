'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'

interface VoteData {
  temperature: number
  voteScore: number
  ups: number
  downs: number
  userVote: 'UP' | 'DOWN' | null
}

interface UseVoteResult {
  vote: (dealId: string, type: 'UP' | 'DOWN') => Promise<void>
  isLoading: boolean
  voteData: VoteData | null
}

export function useVote(initialData?: VoteData): UseVoteResult {
  const [isPending, startTransition] = useTransition()
  const [voteData, setVoteData] = useState<VoteData | null>(initialData || null)

  const vote = async (dealId: string, type: 'UP' | 'DOWN') => {
    // Optimistic update
    const currentVote = voteData?.userVote
    const isTogglingOff = currentVote === type
    
    const optimisticData: VoteData = voteData
      ? {
          ...voteData,
          userVote: isTogglingOff ? null : type,
          ups: voteData.ups + (
            isTogglingOff 
              ? -1 
              : type === 'UP' 
                ? (currentVote === 'DOWN' ? 1 : 1)
                : (currentVote === 'UP' ? -1 : 0)
          ),
          downs: voteData.downs + (
            isTogglingOff && type === 'DOWN'
              ? -1
              : type === 'DOWN'
                ? (currentVote === 'UP' ? 1 : 1)
                : (currentVote === 'DOWN' ? -1 : 0)
          ),
          voteScore: voteData.voteScore + (
            isTogglingOff
              ? (type === 'UP' ? -1 : 1)
              : type === 'UP'
                ? (currentVote === 'DOWN' ? 2 : 1)
                : (currentVote === 'UP' ? -2 : -1)
          ),
          temperature: voteData.temperature, // Will be updated from server
        }
      : {
          temperature: 0,
          voteScore: type === 'UP' ? 1 : -1,
          ups: type === 'UP' ? 1 : 0,
          downs: type === 'DOWN' ? 1 : 0,
          userVote: type,
        }

    setVoteData(optimisticData)

    startTransition(async () => {
      try {
        const response = await fetch(`/api/deals/${dealId}/vote`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ type }),
        })

        if (!response.ok) {
          const error = await response.json()
          
          if (response.status === 429) {
            toast.error('Too many votes! Please slow down.')
          } else if (response.status === 401) {
            toast.error('Please sign in to vote')
          } else {
            toast.error(error.error || 'Failed to vote')
          }
          
          // Revert optimistic update on error
          setVoteData(voteData)
          return
        }

        const data = await response.json()
        
        // Update with server data
        setVoteData({
          temperature: data.temperature,
          voteScore: data.voteScore,
          ups: data.ups,
          downs: data.downs,
          userVote: data.userVote,
        })
      } catch (error) {
        console.error('Vote error:', error)
        toast.error('Failed to vote')
        // Revert optimistic update
        setVoteData(voteData)
      }
    })
  }

  return {
    vote,
    isLoading: isPending,
    voteData,
  }
}

