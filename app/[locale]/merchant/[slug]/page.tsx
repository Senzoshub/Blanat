import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { computeHotScore } from '@/lib/ranking';
import { DealCard } from '@/components/deals/deal-card';
import { DealsGrid } from '@/components/deals/deals-grid';
import { HotList } from '@/components/sidebar/hot-list';
import { Button } from '@/components/ui/button';
import { Heart, ExternalLink, MapPin, Globe } from 'lucide-react';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
};

export default async function MerchantPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  const sp = await searchParams;
  
  const page = parseInt(sp.page || '1');
  const limit = 20;
  const skip = (page - 1) * limit;

  // Fetch merchant
  const merchant = await prisma.merchant.findUnique({
    where: { slug },
    include: {
      _count: {
        select: { deals: true }
      }
    }
  });

  if (!merchant) {
    notFound();
  }

  // Fetch deals for this merchant
  const deals = await prisma.deal.findMany({
    where: {
      merchantId: merchant.id,
      status: 'APPROVED'
    },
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
    orderBy: { temperature: 'desc' },
    skip,
    take: limit
  });

  // Compute hot scores
  const dealsWithScores = deals.map(deal => {
    const { hotScore, temperature } = computeHotScore(deal.votes, deal.createdAt);
    return { ...deal, hotScore, temperature };
  });

  // Fetch total count for pagination
  const totalDeals = await prisma.deal.count({
    where: {
      merchantId: merchant.id,
      status: 'APPROVED'
    }
  });

  const totalPages = Math.ceil(totalDeals / limit);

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
      {/* Merchant Header */}
      <div className="mosaic p-8 mb-8">
        <div className={`flex items-center gap-6 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
          {/* Logo */}
          <div className="flex-shrink-0">
            {merchant.logoUrl ? (
              <img 
                src={merchant.logoUrl}
                alt={`Logo ${merchant.name}`}
                className="w-20 h-20 rounded-2xl object-cover bg-white/10 p-2"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {merchant.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold text-white mb-2">
              {merchant.name}
            </h1>
            <div className="flex items-center gap-4 text-white/80 text-sm mb-4">
              <span className="flex items-center gap-1">
                <span aria-hidden="true">📦</span>
                {totalDeals} offre{totalDeals > 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex-shrink-0 space-y-3">
            {merchant.website && (
              <a
                href={merchant.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20"
              >
                <ExternalLink className="w-4 h-4" />
                {isRTL ? "زيارة الموقع" : "Visiter le site"}
              </a>
            )}
            <Button
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 w-full"
            >
              <Heart className="w-4 h-4 mr-2" />
              {isRTL ? "متابعة" : "Suivre"}
            </Button>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="xl:col-span-3">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-token mb-4">
              {isRTL ? "أحدث العروض" : "Dernières offres"}
            </h2>
          </div>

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
  
  const merchant = await prisma.merchant.findUnique({
    where: { slug },
    include: {
      _count: {
        select: { deals: true }
      }
    }
  });

  if (!merchant) {
    return {
      title: 'Marchand introuvable',
      description: 'Ce marchand n\'existe pas.'
    };
  }

  const title = `Offres ${merchant.name} - MaroDeals`;
  const description = `Découvrez toutes les offres et deals de ${merchant.name} au Maroc. ${merchant._count.deals} offre${merchant._count.deals > 1 ? 's' : ''} disponible${merchant._count.deals > 1 ? 's' : ''}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: merchant.logoUrl ? [merchant.logoUrl] : [],
      type: 'website'
    }
  };
}
