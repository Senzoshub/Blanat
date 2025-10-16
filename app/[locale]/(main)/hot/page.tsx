import { getDealsData } from '@/lib/deals/queries'
import { prisma } from '@/lib/prisma'
import DealCard from '@/components/deals/deal-card'
import { FilterBar } from '@/components/deals/filter-bar'
import { PaginationButtons } from '@/components/deals/pagination-buttons'
import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'

interface PageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    cursor?: string
    category?: string
    merchant?: string
    type?: 'local' | 'online' | 'all'
    minPrice?: string
    maxPrice?: string
  }>
}

// Revalidate every 60 seconds
export const revalidate = 60

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'nav' })
  
  return {
    title: `${t('hot')} - Morocco Deals`,
    description: 'Découvrez les meilleurs bons plans chauds du Maroc',
  }
}

export default async function HotDealsPage({ params, searchParams }: PageProps) {
  const { locale } = await params
  const {
    cursor,
    category,
    merchant,
    type = 'all',
    minPrice,
    maxPrice,
  } = await searchParams

  const t = await getTranslations({ locale, namespace: 'nav' })
  
  // Parse filters
  const filters = {
    category,
    merchant,
    type: type as 'local' | 'online' | 'all',
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
  }

  // Fetch data
  const { deals, hasMore, nextCursor, total } = await getDealsData({
    sortBy: 'hot',
    filters,
    pagination: { cursor },
  })

  const [categories, merchants] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true, nameAr: true, slug: true, icon: true },
      orderBy: { name: 'asc' },
    }),
    prisma.merchant.findMany({
      select: { id: true, name: true, slug: true, domain: true },
      orderBy: { name: 'asc' },
    }),
  ])
  
  const totalCount = total

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
          🔥 {t('hot')}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr' 
            ? 'Les bons plans les plus populaires du moment'
            : 'العروض الأكثر شعبية في الوقت الحالي'
          }
        </p>
      </div>

      {/* Filters */}
      <FilterBar 
        categories={categories} 
        merchants={merchants}
        locale={locale}
      />

      {/* Deals Grid */}
      {deals.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {deals.map((deal) => (
              <DealCard 
                key={deal.id} 
                deal={deal} 
                locale={locale as 'fr' | 'ar'} 
              />
            ))}
          </div>

          {/* Pagination */}
          <PaginationButtons
            hasMore={hasMore}
            cursor={nextCursor}
            totalCount={totalCount}
            currentCount={deals.length}
            locale={locale}
          />
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            {locale === 'fr' 
              ? 'Aucun bon plan trouvé avec ces filtres'
              : 'لم يتم العثور على عروض بهذه الفلاتر'
            }
          </p>
        </div>
      )}
    </div>
  )
}
