import { Suspense } from 'react'
import { SearchResults } from '@/components/search/search-results'
import { SearchBar } from '@/components/search/search-bar'
import { SearchFilters } from '@/components/search/search-filters'
import { prisma } from '@/lib/prisma'
import { getDealsData } from '@/lib/deals/queries'
import { getTranslations } from 'next-intl/server'
import { getMeiliClient } from '@/lib/meilisearch/client'

interface PageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    q?: string
    category?: string
    merchant?: string
    minPrice?: string
    maxPrice?: string
    page?: string
    orderBy?: string
  }>
}

export async function generateMetadata({ params, searchParams }: PageProps) {
  const { locale } = await params
  const { q } = await searchParams
  
  return {
    title: q 
      ? `${locale === 'fr' ? 'Recherche' : 'بحث'}: ${q} - Morocco Deals`
      : `${locale === 'fr' ? 'Recherche' : 'بحث'} - Morocco Deals`,
  }
}

export default async function SearchPage({ params, searchParams }: PageProps) {
  const { locale } = await params
  const { q, category, merchant, minPrice, maxPrice, page, orderBy } = await searchParams

  // Check if Meilisearch is available
  const meiliClient = getMeiliClient()
  const isSearchEnabled = !!meiliClient

  const minPriceValue = minPrice ? Number(minPrice) : undefined
  const maxPriceValue = maxPrice ? Number(maxPrice) : undefined
  const pageNumber = page ? Number(page) || 1 : 1
  const sortParam =
    orderBy === 'new'
      ? 'new'
      : orderBy === 'temperature'
      ? 'temperature'
      : 'hot'

  const { deals, total, totalPages, page: currentPage, limit } = await getDealsData({
    sortBy: sortParam,
    filters: {
      query: q,
      category,
      merchant,
      minPrice: minPriceValue,
      maxPrice: maxPriceValue,
    },
    pagination: {
      cursor: pageNumber > 1 ? String(pageNumber) : undefined,
      limit: 20,
    },
  })

  const enrichedDeals = deals.map((deal) => {
    const imageUrl =
      "imageUrl" in deal && typeof (deal as any).imageUrl === "string"
        ? (deal as any).imageUrl
        : deal.images?.[0]?.url ?? null

    return {
      ...deal,
      imageUrl,
      ups: deal._count?.votes ?? 0,
      downs: 0,
      createdAt:
        deal.createdAt instanceof Date
          ? deal.createdAt.toISOString()
          : deal.createdAt,
    }
  })

  // Get categories for filters
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      nameAr: true,
      slug: true,
    },
  })

  // Get merchants for filters
  const merchants = await prisma.merchant.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  })

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          {locale === 'fr' ? '🔍 Recherche' : '🔍 بحث'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr' 
            ? 'Trouvez les meilleurs deals instantanément'
            : 'ابحث عن أفضل العروض فورًا'
          }
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar initialQuery={q} locale={locale as 'fr' | 'ar'} />
      </div>

      {/* Meilisearch Status */}
      {!isSearchEnabled && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">⚠️</span>
            <p className="text-yellow-800">
              {locale === 'fr' 
                ? 'Recherche désactivée en local: lancez Meilisearch (docker) ou renseignez MEILISEARCH_HOST/KEY.'
                : 'البحث معطل محليًا: شغل Meilisearch (docker) أو اضبط MEILISEARCH_HOST/KEY.'
              }
            </p>
          </div>
        </div>
      )}

      {/* Filters & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1">
          <SearchFilters 
            categories={categories}
            merchants={merchants}
            currentFilters={{
              query: q,
              category: category || undefined,
              merchant: merchant || undefined,
              minPrice: minPriceValue,
              maxPrice: maxPriceValue,
              orderBy: orderBy || 'hot',
              page: currentPage,
            }}
            locale={locale as 'fr' | 'ar'}
          />
        </aside>

        {/* Results */}
        <main className="lg:col-span-3">
          <Suspense fallback={<SearchSkeleton />}>
            <SearchResults 
              deals={enrichedDeals}
              query={q || ''}
              pagination={{
                page: currentPage,
                totalPages,
                limit,
                total,
              }}
              locale={locale as 'fr' | 'ar'} 
            />
          </Suspense>
        </main>
      </div>
    </div>
  )
}

function SearchSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-muted rounded-lg h-48 animate-pulse" />
      ))}
    </div>
  )
}
