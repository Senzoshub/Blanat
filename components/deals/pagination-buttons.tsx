'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

interface PaginationButtonsProps {
  hasMore: boolean
  cursor?: string | null
  totalCount?: number
  currentCount?: number
  locale: string
}

export function PaginationButtons({
  hasMore,
  cursor,
  totalCount,
  currentCount,
  locale
}: PaginationButtonsProps) {
  const t = useTranslations('pagination')
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)

  const handleLoadMore = () => {
    if (!cursor || !hasMore) return
    
    setLoading(true)
    const params = new URLSearchParams(searchParams.toString())
    params.set('cursor', cursor)
    router.push(`?${params.toString()}`)
  }

  const handlePrevious = () => {
    setLoading(true)
    const params = new URLSearchParams(searchParams.toString())
    params.delete('cursor')
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex flex-col items-center gap-4 py-8">
      {/* Stats */}
      {totalCount !== undefined && currentCount !== undefined && (
        <p className="text-sm text-muted-foreground">
          {t('showing', { start: 1, end: currentCount, total: totalCount })}
        </p>
      )}

      {/* Buttons */}
      <div className="flex items-center gap-3">
        {searchParams.has('cursor') && (
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={loading}
            className="gap-2"
          >
            {locale === 'ar' ? (
              <>
                {t('previous')}
                <ChevronRight className="h-4 w-4" />
              </>
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                {t('previous')}
              </>
            )}
          </Button>
        )}
        
        {hasMore ? (
          <Button
            onClick={handleLoadMore}
            disabled={loading || !cursor}
            className="gap-2"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {locale === 'ar' ? (
              <>
                <ChevronLeft className="h-4 w-4" />
                {t('loadMore')}
              </>
            ) : (
              <>
                {t('loadMore')}
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t('noMore')}
          </p>
        )}
      </div>
    </div>
  )
}

