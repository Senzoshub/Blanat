import { NextRequest, NextResponse } from 'next/server'
import { safeIndex, DEALS_INDEX } from '@/lib/meilisearch/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q') || ''
    const category = searchParams.get('category')
    const merchant = searchParams.get('merchant')
    const isLocal = searchParams.get('local')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const hideExpired = searchParams.get('hideExpired') === 'true'
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Build filter array
    const filters: string[] = []

    // Only approved deals
    filters.push('status = APPROVED')

    // Hide expired deals
    if (hideExpired) {
      const now = Date.now()
      filters.push(`(expiresAt > ${now} OR expiresAt = null)`)
    }

    // Category filter
    if (category) {
      filters.push(`categoryName = "${category}"`)
    }

    // Merchant filter
    if (merchant) {
      filters.push(`merchantName = "${merchant}"`)
    }

    // Local/Online filter
    if (isLocal === 'true') {
      filters.push('isLocal = true')
    } else if (isLocal === 'false') {
      filters.push('isLocal = false')
    }

    // Price range
    if (minPrice) {
      filters.push(`price >= ${minPrice}`)
    }
    if (maxPrice) {
      filters.push(`price <= ${maxPrice}`)
    }

    // Search
    const index = await safeIndex(DEALS_INDEX)
    if (!index) {
      return NextResponse.json(
        { error: 'Search service unavailable' },
        { status: 503 }
      )
    }

    const results = await index.search(query, {
      filter: filters,
      limit,
      offset,
      sort: ['temperature:desc', 'createdAt:desc'],
      attributesToHighlight: ['title', 'description'],
    })

    return NextResponse.json({
      hits: results.hits,
      query: results.query,
      processingTimeMs: results.processingTimeMs,
      limit: results.limit,
      offset: results.offset,
      estimatedTotalHits: results.estimatedTotalHits,
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}
