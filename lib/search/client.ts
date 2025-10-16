import { MeiliSearch } from 'meilisearch';
import { env } from '@/lib/env';

// Lazy Meilisearch client - returns null if not configured
let meilisearchClient: MeiliSearch | null = null;

export function getMeilisearchClient(): MeiliSearch | null {
  // Return cached client if already initialized
  if (meilisearchClient !== null) {
    return meilisearchClient;
  }

  // Check if Meilisearch is configured
  if (!env.MEILISEARCH_HOST || !env.MEILISEARCH_KEY) {
    console.warn('Meilisearch not configured. Search will use database fallback.');
    meilisearchClient = null;
    return null;
  }

  try {
    // Initialize Meilisearch client
    meilisearchClient = new MeiliSearch({
      host: env.MEILISEARCH_HOST,
      apiKey: env.MEILISEARCH_KEY,
    });

    console.log('Meilisearch client initialized successfully.');
    return meilisearchClient;
  } catch (error) {
    console.error('Failed to initialize Meilisearch client:', error);
    meilisearchClient = null;
    return null;
  }
}

// Search deals using Meilisearch
export async function searchDeals(
  query: string,
  options: {
    category?: string;
    merchant?: string;
    minPrice?: number;
    maxPrice?: number;
    orderBy?: 'hot' | 'new' | 'price_asc' | 'price_desc';
    page?: number;
    limit?: number;
  } = {}
): Promise<{
  hits: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} | null> {
  const client = getMeilisearchClient();
  
  if (!client) {
    return null;
  }

  try {
    const {
      category,
      merchant,
      minPrice,
      maxPrice,
      orderBy = 'hot',
      page = 1,
      limit = 20
    } = options;

    // Build search parameters
    const searchParams: any = {
      q: query,
      limit,
      offset: (page - 1) * limit,
      attributesToRetrieve: [
        'id',
        'title',
        'description',
        'link',
        'priceMAD',
        'originalMAD',
        'imageUrl',
        'temperature',
        'hotScore',
        'createdAt',
        'merchant',
        'category',
        'user'
      ],
      attributesToHighlight: ['title', 'description'],
      highlightPreTag: '<mark class="bg-brand-gold/20 text-brand-gold">',
      highlightPostTag: '</mark>'
    };

    // Add filters
    const filters: string[] = [];
    
    if (category) {
      filters.push(`category.slug = "${category}"`);
    }
    
    if (merchant) {
      filters.push(`merchant.slug = "${merchant}"`);
    }
    
    if (minPrice !== undefined) {
      filters.push(`priceMAD >= ${minPrice}`);
    }
    
    if (maxPrice !== undefined) {
      filters.push(`priceMAD <= ${maxPrice}`);
    }

    // Only show approved deals
    filters.push('status = "APPROVED"');

    if (filters.length > 0) {
      searchParams.filter = filters.join(' AND ');
    }

    // Add sorting
    switch (orderBy) {
      case 'new':
        searchParams.sort = ['createdAt:desc'];
        break;
      case 'price_asc':
        searchParams.sort = ['priceMAD:asc'];
        break;
      case 'price_desc':
        searchParams.sort = ['priceMAD:desc'];
        break;
      case 'hot':
      default:
        searchParams.sort = ['temperature:desc', 'hotScore:desc'];
        break;
    }

    // Perform search
    const searchResult = await client.index('deals').search(searchParams);

    return {
      hits: searchResult.hits || [],
      total: searchResult.estimatedTotalHits || 0,
      page,
      limit,
      totalPages: Math.ceil((searchResult.estimatedTotalHits || 0) / limit)
    };

  } catch (error) {
    console.error('Meilisearch search error:', error);
    return null;
  }
}

// Get search suggestions
export async function getSearchSuggestions(query: string): Promise<string[]> {
  const client = getMeilisearchClient();
  
  if (!client || !query.trim()) {
    return [];
  }

  try {
    const result = await client.index('deals').search(query, {
      limit: 5,
      attributesToRetrieve: ['title'],
      attributesToCrop: ['title'],
      cropLength: 50
    });

    return result.hits.map((hit: any) => hit.title).filter(Boolean);
  } catch (error) {
    console.error('Meilisearch suggestions error:', error);
    return [];
  }
}

// Check if Meilisearch is available
export function isMeilisearchAvailable(): boolean {
  return getMeilisearchClient() !== null;
}

// Get search stats
export async function getSearchStats(): Promise<{
  totalDeals: number;
  totalCategories: number;
  totalMerchants: number;
} | null> {
  const client = getMeilisearchClient();
  
  if (!client) {
    return null;
  }

  try {
    const [dealsStats, categoriesStats, merchantsStats] = await Promise.all([
      client.index('deals').getStats(),
      client.index('categories').getStats(),
      client.index('merchants').getStats()
    ]);

    return {
      totalDeals: dealsStats.numberOfDocuments || 0,
      totalCategories: categoriesStats.numberOfDocuments || 0,
      totalMerchants: merchantsStats.numberOfDocuments || 0
    };
  } catch (error) {
    console.error('Meilisearch stats error:', error);
    return null;
  }
}
