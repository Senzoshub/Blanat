"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import DealCard from "./deal-card"
import EmptyState from "./empty-state"
import DealCardSkeleton from "./deal-card-skeleton"

interface Deal {
  id: string
  title: string
  description?: string
  imageUrl?: string
  price: number
  originalPrice?: number
  discount?: number
  merchant: {
    name: string
    logo?: string
  }
  category: {
    name: string
  }
  city?: string
  isLocal: boolean
  createdAt: Date
  expiresAt?: Date
  hotScore: number
  votes: {
    upvotes: number
    downvotes: number
  }
  tags?: string[]
}

interface DealsGridProps {
  deals: Deal[]
  locale: string
  loading?: boolean
  currentPage?: number
  totalPages?: number
}

export default function DealsGrid({ 
  deals, 
  locale, 
  loading = false, 
  currentPage = 1, 
  totalPages = 1
}: DealsGridProps) {
  const isRTL = locale === "ar"
  
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <DealCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }
  
  if (deals.length === 0) {
    return <EmptyState locale={locale} />
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Grille des deals */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {deals.map((deal) => (
          <DealCard
            key={deal.id}
            deal={deal}
            locale={locale}
            onVote={undefined}
          />
        ))}
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className={`flex justify-center items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {/* TODO: Implement page change */}}
              disabled={currentPage <= 1}
            >
            <ChevronLeft className="w-4 h-4" />
            {isRTL ? "السابق" : "Précédent"}
          </Button>
          
          <div className="flex gap-1">
            {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
              const page = i + 1
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => {/* TODO: Implement page change */}}
                  className={currentPage === page ? "bg-brand-blue text-white" : ""}
                >
                  {page}
                </Button>
              )
            })}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => {/* TODO: Implement page change */}}
            disabled={currentPage >= totalPages}
          >
            {isRTL ? "التالي" : "Suivant"}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
