"use client"

import { ChevronUp, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"

interface VoteWidgetProps {
  upvotes: number
  downvotes: number
  userVote?: 'UP' | 'DOWN' | null
  onVote?: (vote: 'UP' | 'DOWN' | null) => void
  locale: string
}

export function VoteWidget({ upvotes, downvotes, userVote, onVote, locale }: VoteWidgetProps) {
  const isRTL = locale === "ar"
  
  const handleVote = (vote: 'UP' | 'DOWN') => {
    if (!onVote) return
    
    // Si on clique sur le même vote, on l'annule
    if (userVote === vote) {
      onVote(null)
    } else {
      onVote(vote)
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleVote('UP')}
        className={`h-8 w-8 p-0 ${userVote === 'UP' ? 'text-brand-blue bg-brand-blue/10' : 'text-muted-foreground hover:text-brand-blue'}`}
        aria-label={isRTL ? "تصويت إيجابي" : "Voter positivement"}
      >
        <ChevronUp className="h-4 w-4" />
      </Button>
      
      <span className="text-sm font-medium text-foreground min-w-[20px] text-center">
        {upvotes - downvotes}
      </span>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleVote('DOWN')}
        className={`h-8 w-8 p-0 ${userVote === 'DOWN' ? 'text-red-500 bg-red-500/10' : 'text-muted-foreground hover:text-red-500'}`}
        aria-label={isRTL ? "تصويت سلبي" : "Voter négativement"}
      >
        <ChevronDown className="h-4 w-4" />
      </Button>
    </div>
  )
}
