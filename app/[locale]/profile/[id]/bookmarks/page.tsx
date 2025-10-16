import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { DealCard } from '@/components/deals/deal-card';
import { DealsGrid } from '@/components/deals/deals-grid';
import { Card } from '@/components/ui/card';
import { BookmarkCheck } from 'lucide-react';
import Link from 'next/link';

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ page?: string }>;
};

export default async function BookmarksPage({ params, searchParams }: Props) {
  const { locale, id: userId } = await params;
  const sp = await searchParams;
  const isRTL = locale === "ar";
  
  const page = parseInt(sp.page || '1');
  const limit = 20;
  const skip = (page - 1) * limit;

  // Get user profile
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true
    }
  });

  if (!user) {
    notFound();
  }

  // Get bookmarked deals
  const [bookmarks, totalBookmarks] = await Promise.all([
    prisma.bookmark.findMany({
      where: { userId },
      include: {
        deal: {
          include: {
            merchant: { select: { name: true, slug: true, logoUrl: true } },
            category: { select: { name: true, slug: true } },
            user: {
              include: { profile: true }
            },
            _count: { select: { comments: true, votes: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.bookmark.count({
      where: { userId }
    })
  ]);

  const deals = bookmarks.map(bookmark => ({
    ...bookmark.deal,
    isBookmarked: true // All deals in this page are bookmarked
  }));

  const totalPages = Math.ceil(totalBookmarks / limit);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <BookmarkCheck className="w-8 h-8 text-brand-gold" />
            <h1 className="text-3xl font-bold text-token">
              {isRTL ? 'المفضلة' : 'Mes favoris'}
            </h1>
          </div>
          <p className="text-muted">
            {isRTL 
              ? `لديك ${totalBookmarks} صفقة محفوظة في المفضلة`
              : `Vous avez ${totalBookmarks} deals sauvegardés dans vos favoris`
            }
          </p>
        </div>

        {/* Back to profile */}
        <div className="mb-6">
          <Link 
            href={`/${locale}/profile/${userId}`}
            className="inline-flex items-center gap-2 text-brand-blue hover:text-brand-teal transition-colors"
          >
            <span>←</span>
            <span>
              {isRTL ? 'العودة إلى الملف الشخصي' : 'Retour au profil'}
            </span>
          </Link>
        </div>

        {deals.length === 0 ? (
          <Card className="p-12 text-center">
            <BookmarkCheck className="w-16 h-16 mx-auto mb-4 text-muted opacity-50" />
            <h3 className="text-xl font-semibold text-token mb-2">
              {isRTL ? 'لا توجد صفقات محفوظة' : 'Aucun favori'}
            </h3>
            <p className="text-muted mb-6">
              {isRTL 
                ? 'ابدأ بحفظ الصفقات التي تعجبك لمراجعتها لاحقاً'
                : 'Commencez à sauvegarder les deals qui vous intéressent pour les revoir plus tard'
              }
            </p>
            <Link 
              href={`/${locale}/hot`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-brand-blue text-white rounded-lg hover:bg-brand-teal transition-colors"
            >
              <span>
                {isRTL ? 'تصفح الصفقات الساخنة' : 'Découvrir les deals'}
              </span>
            </Link>
          </Card>
        ) : (
          <>
            {/* Deals Grid */}
            <DealsGrid items={deals} locale={locale} />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {/* Previous Button */}
                {page > 1 && (
                  <Link
                    href={`/${locale}/profile/${userId}/bookmarks?page=${page - 1}`}
                    className="flex items-center gap-2 px-4 py-2 bg-surface border border-token rounded-lg hover:bg-surface/80 transition-colors"
                  >
                    <span>←</span>
                    <span>
                      {isRTL ? 'التالي' : 'Précédent'}
                    </span>
                  </Link>
                )}

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = Math.max(1, page - 2) + i;
                    if (pageNum > totalPages) return null;
                    
                    return (
                      <Link
                        key={pageNum}
                        href={`/${locale}/profile/${userId}/bookmarks?page=${pageNum}`}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          pageNum === page
                            ? 'bg-brand-blue text-white'
                            : 'bg-surface border border-token hover:bg-surface/80'
                        }`}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}
                </div>

                {/* Next Button */}
                {page < totalPages && (
                  <Link
                    href={`/${locale}/profile/${userId}/bookmarks?page=${page + 1}`}
                    className="flex items-center gap-2 px-4 py-2 bg-surface border border-token rounded-lg hover:bg-surface/80 transition-colors"
                  >
                    <span>
                      {isRTL ? 'السابق' : 'Suivant'}
                    </span>
                    <span>→</span>
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale, id: userId } = await params;
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true
    }
  });

  if (!user) {
    return {
      title: 'Utilisateur introuvable',
      description: 'Cet utilisateur n\'existe pas.'
    };
  }

  const displayName = user.profile?.displayName || user.email?.split('@')[0] || 'Utilisateur';
  const title = `Favoris de ${displayName} - MaroDeals`;
  const description = `Découvrez les deals favoris de ${displayName} sur MaroDeals.`;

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
