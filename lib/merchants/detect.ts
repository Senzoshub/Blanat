/**
 * Merchant detection from URL
 */

import { prisma } from '@/lib/prisma'

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url)
    // Remove www. prefix
    return urlObj.hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

/**
 * Generate merchant name from domain
 */
export function generateMerchantName(domain: string): string {
  // Remove TLD and capitalize
  const name = domain.split('.')[0]
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/**
 * Generate slug from domain
 */
export function generateSlug(domain: string): string {
  return domain.split('.')[0].toLowerCase()
}

/**
 * Detect or create merchant from URL
 */
export async function detectOrCreateMerchant(url: string): Promise<{
  id: string
  name: string
  slug: string
  domain: string
} | null> {
  const domain = extractDomain(url)
  
  if (!domain) {
    return null
  }

  // Try to find existing merchant
  let merchant = await prisma.merchant.findUnique({
    where: { domain },
    select: {
      id: true,
      name: true,
      slug: true,
      domain: true,
    },
  })

  // Create if doesn't exist
  if (!merchant) {
    const name = generateMerchantName(domain)
    const slug = generateSlug(domain)
    
    try {
      merchant = await prisma.merchant.create({
        data: {
          name,
          slug,
          domain,
          website: url.split('?')[0].split('#')[0], // Clean URL
        },
        select: {
          id: true,
          name: true,
          slug: true,
          domain: true,
        },
      })
    } catch (error) {
      // Handle race condition - try to find again
      merchant = await prisma.merchant.findUnique({
        where: { domain },
        select: {
          id: true,
          name: true,
          slug: true,
          domain: true,
        },
      })
    }
  }

  return merchant
}

/**
 * Popular Moroccan merchants
 */
export const POPULAR_MERCHANTS = [
  { domain: 'jumia.ma', name: 'Jumia' },
  { domain: 'marjane.ma', name: 'Marjane' },
  { domain: 'electroplanet.ma', name: 'Electroplanet' },
  { domain: 'avito.ma', name: 'Avito' },
  { domain: 'amazon.com', name: 'Amazon' },
  { domain: 'aliexpress.com', name: 'AliExpress' },
  { domain: 'shein.com', name: 'Shein' },
]

