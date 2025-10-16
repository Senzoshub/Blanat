'use client'

import { ArrowUp, ArrowDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useVote } from '@/hooks/use-vote'
import { cn } from '@/lib/utils'
import { getTemperatureColor, getTemperatureEmoji } from '@/lib/ranking'

interface VoteButtonsProps {
  dealId: string
  initialTemperature: number
  initialVoteScore: number
  initialUps: number
  initialDowns: number
  initialUserVote?: 'UP' | 'DOWN' | null
  variant?: 'default' | 'compact'
  locale: 'fr' | 'ar'
}

export function VoteButtons({
  dealId,
  initialTemperature,
  initialVoteScore,
  initialUps,
  initialDowns,
  initialUserVote = null,
  variant = 'default',
  locale,
}: VoteButtonsProps) {
  const { vote, isLoading, voteData } = useVote({
    temperature: initialTemperature,
    voteScore: initialVoteScore,
    ups: initialUps,
    downs: initialDowns,
    userVote: initialUserVote,
  })

  const currentData = voteData || {
    temperature: initialTemperature,
    voteScore: initialVoteScore,
    ups: initialUps,
    downs: initialDowns,
    userVote: initialUserVote,
  }

  const handleVote = (type: 'UP' | 'DOWN') => {
    vote(dealId, type)
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleVote('UP')}
          disabled={isLoading}
          className={cn(
            'h-7 w-7 p-0',
            currentData.userVote === 'UP' && 'text-green-600 bg-green-50 dark:bg-green-950'
          )}
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
        
        <span className={cn(
          'text-sm font-semibold min-w-[2rem] text-center',
          currentData.voteScore > 0 && 'text-green-600',
          currentData.voteScore < 0 && 'text-red-600'
        )}>
          {currentData.voteScore > 0 ? '+' : ''}{currentData.voteScore}
        </span>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleVote('DOWN')}
          disabled={isLoading}
          className={cn(
            'h-7 w-7 p-0',
            currentData.userVote === 'DOWN' && 'text-red-600 bg-red-50 dark:bg-red-950'
          )}
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Upvote */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleVote('UP')}
        disabled={isLoading}
        className={cn(
          'h-8 w-8 p-0 rounded-full',
          currentData.userVote === 'UP' && 'text-green-600 bg-green-50 dark:bg-green-950 hover:bg-green-100'
        )}
        title={locale === 'fr' ? 'Voter pour' : 'تصويت إيجابي'}
      >
        <ArrowUp className="h-5 w-5" />
      </Button>

      {/* Score & Temperature */}
      <div className="flex flex-col items-center">
        <div className={cn(
          'text-lg font-bold',
          currentData.voteScore > 0 && 'text-green-600',
          currentData.voteScore < 0 && 'text-red-600',
          currentData.voteScore === 0 && 'text-muted-foreground'
        )}>
          {currentData.voteScore > 0 ? '+' : ''}{currentData.voteScore}
        </div>
        
        <div className={cn(
          'text-xs font-semibold',
          getTemperatureColor(currentData.temperature)
        )}>
          {getTemperatureEmoji(currentData.temperature)} {currentData.temperature}°
        </div>
      </div>

      {/* Downvote */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleVote('DOWN')}
        disabled={isLoading}
        className={cn(
          'h-8 w-8 p-0 rounded-full',
          currentData.userVote === 'DOWN' && 'text-red-600 bg-red-50 dark:bg-red-950 hover:bg-red-100'
        )}
        title={locale === 'fr' ? 'Voter contre' : 'تصويت سلبي'}
      >
        <ArrowDown className="h-5 w-5" />
      </Button>
    </div>
  )
}

