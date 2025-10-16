import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { computeHotScore } from '@/lib/ranking';
import { DealCard } from '@/components/deals/deal-card';
import { CommentThread } from '@/components/comments/thread';
import { VoteWidget } from '@/components/ui/vote-widget';
import { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://morocco-deals.com';
  
  try {
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        category: { select: { name: true } },
        merchant: { select: { name: true } },
        user: { 
          include: { profile: { select: { displayName: true } } }
        },
        images: {
          orderBy: { order: 'asc' },
          take: 1,
        },
      }
    });

    if (!deal || deal.status !== 'APPROVED') {
      return {
        title: 'Deal non trouvé',
        description: 'Le deal demandé n\'existe pas ou n\'est pas disponible.'
      };
    }

    const title = `${deal.title} - ${deal.category.name} | Morocco Deals`;
    const description = deal.description || `Découvrez cette offre ${deal.category.name.toLowerCase()} chez ${deal.merchant?.name || 'ce marchand'}. Prix: ${deal.priceMAD} MAD${deal.originalMAD ? ` (au lieu de ${deal.originalMAD} MAD)` : ''}.`;
    
    const imageUrl = (deal as any).imageUrl || deal.images?.[0]?.url || `${siteUrl}/api/og/deal/${deal.id}`;
    
    return {
      title,
      description,
      alternates: {
        canonical: `${siteUrl}/${locale}/deal/${deal.id}`,
        languages: {
          'fr': `${siteUrl}/fr/deal/${deal.id}`,
          'ar': `${siteUrl}/ar/deal/${deal.id}`
        }
      },
      openGraph: {
        title,
        description,
        url: `${siteUrl}/${locale}/deal/${deal.id}`,
        siteName: 'Morocco Deals',
        locale: locale === 'ar' ? 'ar_MA' : 'fr_FR',
        type: 'article',
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: deal.title
          }
        ]
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [imageUrl]
      },
      other: {
        'article:published_time': deal.createdAt.toISOString(),
        'article:modified_time': deal.updatedAt.toISOString(),
        'article:author': deal.user.profile?.displayName || deal.user.email,
        'article:section': deal.category.name,
        'product:price:amount': deal.priceMAD.toString(),
        'product:price:currency': 'MAD',
        'product:availability': deal.expiresAt ? 'limited' : 'in_stock',
        'product:condition': 'new'
      }
    };
  } catch (error) {
    console.error('Error generating metadata:', error);
    return {
      title: 'Deal | Morocco Deals',
      description: 'Découvrez les meilleures offres au Maroc'
    };
  }
}

export default async function DealDetailPage({ params }: Props) {
  const { locale, id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch deal with all related data (with cache tags)
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      merchant: true,
      category: true,
      user: {
        include: { profile: true }
      },
      votes: {
        select: { delta: true, userId: true }
      },
      comments: {
        where: { status: 'OK' },
        include: {
          user: {
            include: { profile: true }
          },
          replies: {
            where: { status: 'OK' },
            include: {
              user: {
                include: { profile: true }
              }
            },
            orderBy: { createdAt: 'asc' }
          },
          _count: {
            select: { replies: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      },
      images: {
        orderBy: { order: 'asc' }
      },
      _count: {
        select: {
          votes: true,
          comments: true,
          bookmarks: true
        }
      }
    }
  });

  if (!deal) {
    notFound();
  }

  // Compute hot score and temperature
  const { hotScore, temperature, ups, downs } = computeHotScore(
    deal.votes,
    deal.createdAt
  );

  // Get user's vote if authenticated
  let userVote = null;
  if (user) {
    const userVoteRecord = deal.votes.find(vote => vote.userId === user.id);
    userVote = userVoteRecord?.delta || null;
  }

  // Fetch related deals (same category)
  const relatedDeals = await prisma.deal.findMany({
    where: {
      categoryId: deal.categoryId,
      id: { not: deal.id },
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
    take: 6
  });

  // Compute hot scores for related deals
  const relatedDealsWithScores = relatedDeals.map(relatedDeal => {
    const { hotScore: relatedHotScore, temperature: relatedTemperature } = 
      computeHotScore(relatedDeal.votes, relatedDeal.createdAt);
    
    return {
      ...relatedDeal,
      hotScore: relatedHotScore,
      temperature: relatedTemperature
    };
  });

  const primaryImage = (deal as any).imageUrl || deal.images?.[0]?.url || null;

  const dealWithScore = {
    ...deal,
    hotScore,
    temperature,
    ups,
    downs,
    userVote,
    imageUrl: primaryImage,
  };

  // Generate JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": deal.title,
    "description": deal.description || `${deal.category.name} offer at ${deal.merchant?.name || 'this merchant'}`,
    "image": primaryImage ? [primaryImage] : undefined,
    "url": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://morocco-deals.com'}/${locale}/deal/${deal.id}`,
    "category": deal.category.name,
    "brand": deal.merchant ? {
      "@type": "Brand",
      "name": deal.merchant.name
    } : undefined,
    "offers": {
      "@type": "Offer",
      "price": deal.priceMAD,
      "priceCurrency": "MAD",
      "availability": deal.expiresAt ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
      "validFrom": deal.createdAt.toISOString(),
      "validThrough": deal.expiresAt?.toISOString(),
      "seller": {
        "@type": "Organization",
        "name": deal.merchant?.name || "Morocco Deals"
      }
    },
    "aggregateRating": deal._count.votes > 0 ? {
      "@type": "AggregateRating",
      "ratingValue": (ups / (ups + downs)).toFixed(2),
      "reviewCount": deal._count.votes,
      "bestRating": "1",
      "worstRating": "1"
    } : undefined
  };

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <DealCard deal={dealWithScore} isDetail={true} />
          
          {/* Large Vote Widget for Detail Page */}
          <div className="mt-6 flex justify-center">
            <VoteWidget
              dealId={deal.id}
              initial={userVote ?? 0}
            />
          </div>
          
          {/* Comments Section */}
          <div className="mt-8">
            <CommentThread 
              dealId={deal.id}
              initialComments={deal.comments.map(comment => ({
                id: comment.id,
                body: comment.body,
                createdAt: comment.createdAt.toISOString(),
                updatedAt: comment.updatedAt.toISOString(),
                status: comment.status,
                score: comment.score,
                user: {
                  id: comment.user.id,
                  displayName: comment.user.profile?.displayName || comment.user.email?.split('@')[0] || 'Utilisateur',
                  avatarUrl: comment.user.profile?.avatarUrl ?? undefined
                },
                replies: comment.replies?.map(reply => ({
                  id: reply.id,
                  body: reply.body,
                  createdAt: reply.createdAt.toISOString(),
                  updatedAt: reply.updatedAt.toISOString(),
                  status: reply.status,
                  score: reply.score,
                  user: {
                    id: reply.user.id,
                    displayName: reply.user.profile?.displayName || reply.user.email?.split('@')[0] || 'Utilisateur',
                    avatarUrl: reply.user.profile?.avatarUrl ?? undefined
                  },
                  repliesCount: 0
                })) || [],
                repliesCount: comment._count?.replies || 0
              }))}
              locale={locale}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Deal Stats */}
          <div className="card p-6 mb-6">
            <h3 className="text-lg font-semibold text-token mb-4">
              Statistiques
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted">Votes</span>
                <span className="text-token font-medium">
                  {ups} 👍 {downs} 👎
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Commentaires</span>
                <span className="text-token font-medium">
                  {deal._count.comments}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Favoris</span>
                <span className="text-token font-medium">
                  {deal._count.bookmarks}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Température</span>
                <span className="text-token font-medium">
                  {temperature}°C
                </span>
              </div>
            </div>
          </div>

          {/* Related Deals */}
          {relatedDealsWithScores.length > 0 && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-token mb-4">
                Autres offres {deal.category.name}
              </h3>
              <div className="space-y-4">
                {relatedDealsWithScores.map((relatedDeal) => (
                  <div key={relatedDeal.id} className="border-b border-token pb-3 last:border-b-0">
                    <a 
                      href={`/${locale}/deal/${relatedDeal.id}`}
                      className="block hover:opacity-80 transition-opacity"
                    >
                      <h4 className="text-sm font-medium text-token line-clamp-2 mb-1">
                        {relatedDeal.title}
                      </h4>
                      <div className="flex items-center justify-between text-xs text-muted">
                        <span>{relatedDeal.merchant?.name || 'Marchand inconnu'}</span>
                        <span>{relatedDeal.temperature}°C</span>
                      </div>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
