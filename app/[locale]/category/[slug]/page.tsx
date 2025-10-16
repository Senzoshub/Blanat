import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { computeHotScore } from '@/lib/ranking';
import { DealCard } from '@/components/deals/deal-card';
import { DealsGrid } from '@/components/deals/deals-grid';
import { HotList } from '@/components/sidebar/hot-list';
import { CategoryFilters } from '@/components/category/category-filters';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ 
    page?: string; 
    sort?: string;
    isLocal?: string;
    merchant?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
};

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  const sp = await searchParams;
  
  const page = parseInt(sp.page || '1');
  const limit = 20;
  const skip = (page - 1) * limit;
  
  // Parse filters
  const isLocal = sp.isLocal === 'true' ? true : sp.isLocal === 'false' ? false : undefined;
  const merchantSlug = sp.merchant;
  const minPrice = sp.minPrice ? parseInt(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? parseInt(sp.maxPrice) : undefined;
  const sortBy = sp.sort || 'hot';

  // Fetch category
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      _count: {
        select: { deals: true }
      }
    }
  });

  if (!category) {
    notFound();
  }

  // Build where clause with filters
  const where: any = {
    categoryId: category.id,
    status: 'APPROVED'
  };

  if (isLocal !== undefined) {
    where.merchant = { isLocal };
  }

  if (merchantSlug) {
    where.merchant = { ...where.merchant, slug: merchantSlug };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.priceMAD = {};
    if (minPrice !== undefined) {
      where.priceMAD.gte = minPrice;
    }
    if (maxPrice !== undefined) {
      where.priceMAD.lte = maxPrice;
    }
  }

  // Build order by
  let orderBy: any = {};
  switch (sortBy) {
    case 'new':
      orderBy = { createdAt: 'desc' };
      break;
    case 'price_asc':
      orderBy = { priceMAD: 'asc' };
      break;
    case 'price_desc':
      orderBy = { priceMAD: 'desc' };
      break;
    case 'hot':
    default:
      orderBy = { temperature: 'desc' };
      break;
  }

  // Fetch deals for this category
  const deals = await prisma.deal.findMany({
    where,
    include: {
      merchant: true,
      category: true,
      user: {
        include: { profile: true }
      },
      votes: {
        select: { delta: true }
      },
      _count: {
        select: { votes: true, comments: true }
      }
    },
    orderBy,
    skip,
    take: limit
  });

  // Compute hot scores
  const dealsWithScores = deals.map(deal => {
    const { hotScore, temperature } = computeHotScore(deal.votes, deal.createdAt);
    return { ...deal, hotScore, temperature };
  });

  // Fetch total count for pagination
  const totalDeals = await prisma.deal.count({ where });

  const totalPages = Math.ceil(totalDeals / limit);

  // Fetch merchants for this category for filter
  const merchants = await prisma.merchant.findMany({
    where: {
      deals: {
        some: {
          categoryId: category.id,
          status: 'APPROVED'
        }
      }
    },
    select: { id: true, name: true, slug: true },
    orderBy: { name: 'asc' }
  });

  // Fetch hottest deals for sidebar
  const hotDeals = await prisma.deal.findMany({
    where: {
      status: 'APPROVED'
    },
    include: {
      merchant: { select: { name: true, slug: true } },
      category: { select: { name: true, slug: true } },
      votes: { select: { delta: true } },
      _count: { select: { votes: true, comments: true } }
    },
    orderBy: { temperature: 'desc' },
    take: 5
  });

  const hotDealsWithScores = hotDeals.map(deal => {
    const { hotScore, temperature } = computeHotScore(deal.votes, deal.createdAt);
    return { ...deal, hotScore, temperature };
  });

  const isRTL = locale === "ar";

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Category Header */}
      <div className="mosaic p-8 mb-8">
        <div className={`flex items-center gap-6 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
          {/* Icon */}
          <div className="flex-shrink-0">
            {category.icon ? (
              <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center">
                <span className="text-3xl">{category.icon}</span>
              </div>
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {category.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold text-white mb-2">
              {category.name}
            </h1>
            {category.nameAr && (
              <p className="text-white/80 text-lg mb-2">
                {category.nameAr}
              </p>
            )}
            <p className="text-white/70 text-sm">
              {totalDeals} offre{totalDeals > 1 ? 's' : ''} disponible{totalDeals > 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="xl:col-span-3">
          {/* Filters */}
          <div className="mb-6">
            <CategoryFilters
              category={category}
              merchants={merchants}
              currentFilters={{
                isLocal,
                merchant: merchantSlug,
                minPrice,
                maxPrice,
                sort: sortBy,
                page
              }}
              locale={locale}
            />
          </div>

          {/* Deals Grid */}
          <DealsGrid 
            items={dealsWithScores}
            locale={locale}
          />
        </div>

        {/* Sidebar */}
        <div className="xl:col-span-1">
          <HotList 
            deals={hotDealsWithScores}
            locale={locale}
            title={isRTL ? "الأكثر شعبية" : "Les plus populaires"}
          />
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      _count: {
        select: { deals: true }
      }
    }
  });

  if (!category) {
    return {
      title: 'Catégorie introuvable',
      description: 'Cette catégorie n\'existe pas.'
    };
  }

  const title = `${category.name} - MaroDeals`;
  const description = `Découvrez les meilleures offres ${category.name.toLowerCase()} au Maroc. ${category._count.deals} offre${category._count.deals > 1 ? 's' : ''} disponible${category._count.deals > 1 ? 's' : ''}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website'
    }
  };
}
