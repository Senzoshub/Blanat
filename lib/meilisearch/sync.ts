/**
 * Meilisearch sync utilities
 */

import { getMeiliClient, safeIndex, DEALS_INDEX } from './client'
import { prisma } from '@/lib/prisma'

export interface MeiliDeal {
  id: string
  title: string
  description: string
  tags: string[]
  merchantName: string | null
  categoryName: string
  city: string | null
  status: string
  price: number | null
  originalPrice: number | null
  createdAt: number // timestamp for sorting
  temperature: number // hot score
  isLocal: boolean
  expiresAt: number | null
}

/**
 * Convert Prisma deal to Meilisearch document
 */
export function dealToMeiliDoc(deal: any): MeiliDeal {
  return {
    id: deal.id,
    title: deal.title,
    description: deal.description,
    tags: deal.tags || [],
    merchantName: deal.merchant?.name || null,
    categoryName: deal.category.name,
    city: deal.city || null,
    status: deal.status,
    price: deal.price,
    originalPrice: deal.originalPrice,
    createdAt: deal.createdAt.getTime(),
    temperature: deal.temperature,
    isLocal: deal.isLocal,
    expiresAt: deal.expiresAt ? deal.expiresAt.getTime() : null,
  }
}

/**
 * Index a single deal
 */
export async function indexDeal(dealId: string): Promise<void> {
  try {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: {
        merchant: {
          select: { name: true },
        },
        category: {
          select: { name: true },
        },
      },
    })

    if (!deal) {
      console.error(`Deal ${dealId} not found`)
      return
    }

    const doc = dealToMeiliDoc(deal)
    const index = await safeIndex(DEALS_INDEX)
    if (!index) {
      console.warn("[meili] skip indexing: client not available")
      return
    }
    await index.addDocuments([doc])
    console.log(`Indexed deal: ${dealId}`)
  } catch (error) {
    console.error(`Error indexing deal ${dealId}:`, error)
  }
}

/**
 * Update a deal in the index
 */
export async function updateDealIndex(dealId: string): Promise<void> {
  await indexDeal(dealId) // Meilisearch upserts automatically
}

/**
 * Delete a deal from the index
 */
export async function deleteDealFromIndex(dealId: string): Promise<void> {
  try {
    const index = await safeIndex(DEALS_INDEX)
    if (!index) {
      console.warn("[meili] skip deletion: client not available")
      return
    }
    await index.deleteDocument(dealId)
    console.log(`Deleted deal from index: ${dealId}`)
  } catch (error) {
    console.error(`Error deleting deal ${dealId}:`, error)
  }
}

/**
 * Bulk index all deals
 */
export async function indexAllDeals(): Promise<number> {
  try {
    const deals = await prisma.deal.findMany({
      include: {
        merchant: {
          select: { name: true },
        },
        category: {
          select: { name: true },
        },
      },
    })

    const docs = deals.map(dealToMeiliDoc)
    
    if (docs.length === 0) {
      console.log('No deals to index')
      return 0
    }

    const index = await safeIndex(DEALS_INDEX)
    if (!index) {
      console.warn("[meili] skip bulk indexing: client not available")
      return 0
    }
    const task = await index.addDocuments(docs)
    console.log(`Indexing ${docs.length} deals... Task ID: ${task.taskUid}`)
    
    return docs.length
  } catch (error) {
    console.error('Error indexing all deals:', error)
    throw error
  }
}

/**
 * Clear the entire index
 */
export async function clearIndex(): Promise<void> {
  try {
    await meiliClient.index(DEALS_INDEX).deleteAllDocuments()
    console.log('Index cleared')
  } catch (error) {
    console.error('Error clearing index:', error)
    throw error
  }
}

/**
 * Get index stats
 */
export async function getIndexStats() {
  try {
    const stats = await meiliClient.index(DEALS_INDEX).getStats()
    return stats
  } catch (error) {
    console.error('Error getting index stats:', error)
    return null
  }
}

