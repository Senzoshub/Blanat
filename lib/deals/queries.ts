import { prisma } from "@/lib/prisma";
import { withCache, cacheKey } from "@/lib/cache";
import { DealStatus, Prisma } from "@prisma/client";

export type DealFilter = {
  status?: DealStatus | "ALL";
  categoryId?: string;
  merchantId?: string;
  isLocal?: boolean;
  city?: string;
  userId?: string;
  sortBy?: "hot" | "new" | "temperature";
  page?: number;
  limit?: number;
  minPriceMAD?: number;
  maxPriceMAD?: number;
};

type LegacyDealFilters = {
  category?: string;
  merchant?: string;
  type?: "local" | "online" | "all";
  minPrice?: number;
  maxPrice?: number;
  query?: string;
};

type LegacyPagination = {
  cursor?: string | null;
  limit?: number;
};

type GetDealsOptions = DealFilter & {
  filters?: LegacyDealFilters;
  pagination?: LegacyPagination;
  next?: unknown;
};

export type DealWithRelations = Prisma.DealGetPayload<{
  include: {
    user: {
      include: {
        profile: true;
      };
    };
    category: true;
    merchant: true;
    images: true;
    _count: {
      select: {
        comments: true;
        votes: true;
      };
    };
  };
}>;

type DealsQueryResult = {
  deals: DealWithRelations[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
  nextCursor: string | null;
};

/**
 * Get deals with caching and filters
 * Cache is segmented by filter params
 * TODO: In production, use Redis with revalidation on vote/submit
 */
export async function getDealsData(options: GetDealsOptions = {}): Promise<DealsQueryResult> {
  const {
    status = "APPROVED",
    categoryId,
    merchantId,
    isLocal,
    city,
    userId,
    sortBy = "hot",
    page,
    limit,
    filters,
    pagination,
    minPriceMAD,
    maxPriceMAD,
  } = options;

  // Resolve filters coming from legacy shape
  let resolvedCategoryId = categoryId;
  let resolvedMerchantId = merchantId;
  let resolvedIsLocal = isLocal;
  let resolvedMinPrice = minPriceMAD;
  let resolvedMaxPrice = maxPriceMAD;
  let resolvedPage = page ?? 1;
  let resolvedLimit = limit ?? 20;
  let resolvedQuery = options.searchTerm;

  if (filters) {
    if (filters.category) {
      resolvedCategoryId = filters.category;
    }
    if (filters.merchant) {
      resolvedMerchantId = filters.merchant;
    }
    if (filters.type === "local") {
      resolvedIsLocal = true;
    } else if (filters.type === "online") {
      resolvedIsLocal = false;
    } else if (filters.type === "all") {
      resolvedIsLocal = undefined;
    }
    if (typeof filters.minPrice === "number") {
      resolvedMinPrice = Math.round(filters.minPrice * 100);
    }
    if (typeof filters.maxPrice === "number") {
      resolvedMaxPrice = Math.round(filters.maxPrice * 100);
    }
    if (filters.query) {
      resolvedQuery = filters.query;
    }
  }

  if (pagination?.cursor) {
    const parsed = parseInt(pagination.cursor, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      resolvedPage = parsed;
    }
  }

  if (pagination?.limit) {
    resolvedLimit = pagination.limit;
  }

  // Generate cache key based on filter
  const key = cacheKey(
    "deals",
    status,
    resolvedCategoryId,
    resolvedMerchantId,
    resolvedIsLocal,
    city,
    userId,
    sortBy,
    resolvedPage,
    resolvedLimit,
    resolvedMinPrice,
    resolvedMaxPrice,
    resolvedQuery
  );

  return withCache<DealsQueryResult>(
    key,
    async () => {
      // Build where clause
      const where: Prisma.DealWhereInput = {};

      if (status !== "ALL") {
        where.status = status as DealStatus;
      }

      if (resolvedCategoryId) {
        where.categoryId = resolvedCategoryId;
      }

      if (resolvedMerchantId) {
        where.merchantId = resolvedMerchantId;
      }

      if (resolvedIsLocal !== undefined) {
        where.isLocal = resolvedIsLocal;
      }

      if (city) {
        where.city = city;
      }

      if (userId) {
        where.userId = userId;
      }

      if (
        resolvedMinPrice !== undefined ||
        resolvedMaxPrice !== undefined
      ) {
        where.priceMAD = {};
        if (resolvedMinPrice !== undefined) {
          where.priceMAD.gte = resolvedMinPrice;
        }
        if (resolvedMaxPrice !== undefined) {
          where.priceMAD.lte = resolvedMaxPrice;
        }
      }

      if (resolvedQuery) {
        where.OR = [
          { title: { contains: resolvedQuery, mode: "insensitive" } },
          { description: { contains: resolvedQuery, mode: "insensitive" } },
          { tags: { has: resolvedQuery.toLowerCase() } },
        ];
      }

      // Build order by
      let orderBy: Prisma.DealOrderByWithRelationInput = {};
      switch (sortBy) {
        case "hot":
          orderBy = { hotScore: "desc" };
          break;
        case "temperature":
          orderBy = { temperature: "desc" };
          break;
        case "new":
        default:
          orderBy = { createdAt: "desc" };
          break;
      }

      // Fetch deals
      const [deals, total] = await Promise.all([
        prisma.deal.findMany({
          where,
          include: {
            user: {
              include: {
                profile: true,
              },
            },
            category: true,
            merchant: true,
            images: true,
            _count: {
              select: {
                comments: true,
                votes: true,
              },
            },
          },
          orderBy,
          skip: (resolvedPage - 1) * resolvedLimit,
          take: resolvedLimit,
        }),
        prisma.deal.count({ where }),
      ]);

      const totalPages = Math.max(1, Math.ceil(total / resolvedLimit));
      const hasMore = resolvedPage < totalPages;
      const nextCursor = hasMore ? String(resolvedPage + 1) : null;

      return {
        deals,
        total,
        page: resolvedPage,
        limit: resolvedLimit,
        totalPages,
        hasMore,
        nextCursor,
      };
    },
    { ttlMinutes: 10 }
  );
}

/**
 * Get single deal by ID with caching
 */
export async function getDealById(id: string) {
  const key = cacheKey("deal", id);

  return withCache(
    key,
    async () => {
      return prisma.deal.findUnique({
        where: { id },
        include: {
          user: {
            include: {
              profile: true,
            },
          },
          category: true,
          merchant: true,
          images: true,
          _count: {
            select: {
              comments: true,
              votes: true,
            },
          },
        },
      });
    },
    { ttlMinutes: 5 }
  );
}

/**
 * Get hot deals (top by temperature)
 */
export async function getHotDeals(limit = 10) {
  const key = cacheKey("deals", "hot", limit);

  return withCache(
    key,
    async () => {
      return prisma.deal.findMany({
        where: {
          status: "APPROVED",
        },
        include: {
          category: true,
          merchant: true,
          images: true,
        },
        orderBy: {
          temperature: "desc",
        },
        take: limit,
      });
    },
    { ttlMinutes: 15 }
  );
}

export async function getHotDealsData(options?: { limit?: number }) {
  const limit = options?.limit ?? 10;
  return getHotDeals(limit);
}

/**
 * Get new deals (latest)
 */
export async function getNewDeals(limit = 20) {
  const key = cacheKey("deals", "new", limit);

  return withCache(
    key,
    async () => {
      return prisma.deal.findMany({
        where: {
          status: "APPROVED",
        },
        include: {
          user: {
            include: {
              profile: true,
            },
          },
          category: true,
          merchant: true,
          images: true,
          _count: {
            select: {
              comments: true,
              votes: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: limit,
      });
    },
    { ttlMinutes: 5 }
  );
}
