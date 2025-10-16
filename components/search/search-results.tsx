"use client";

import DealCard from "@/components/deals/deal-card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Deal = {
  id: string;
  title: string;
  description?: string;
  link: string;
  priceMAD: number;
  originalMAD?: number | null;
  imageUrl?: string;
  temperature: number;
  hotScore: number;
  createdAt: string;
  merchant: {
    name: string;
    slug: string;
    logo?: string | null;
    logoUrl?: string | null;
  } | null;
  category: {
    name: string;
    slug: string;
  };
  user: {
    displayName?: string | null;
    avatarUrl?: string | null;
  };
  _count: {
    comments: number;
    votes: number;
  };
  ups: number;
  downs: number;
  userVote?: number;
};

type Props = {
  deals: Deal[];
  query: string;
  pagination: {
    page: number;
    totalPages: number;
    limit: number;
    total: number;
  };
  locale: string;
};

export function SearchResults({ deals, query, pagination, locale }: Props) {
  const isRTL = locale === "ar";
  const { page, totalPages, total } = pagination;

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, page - Math.floor(maxVisible / 2));
      const end = Math.min(totalPages, start + maxVisible - 1);
      
      if (start > 1) {
        pages.push(1);
        if (start > 2) pages.push('...');
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (end < totalPages) {
        if (end < totalPages - 1) pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  const updatePage = (newPage: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set('page', newPage.toString());
    window.location.href = url.toString();
  };

  if (deals.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-token mb-2">
          {isRTL ? "لا توجد نتائج" : "Aucun résultat trouvé"}
        </h3>
        <p className="text-muted mb-6">
          {query ? (
            isRTL 
              ? `لم نجد أي صفقات تتطابق مع "${query}"`
              : `Aucune offre ne correspond à "${query}"`
          ) : (
            isRTL
              ? "ابحث عن أفضل الصفقات والعروض"
              : "Recherchez les meilleures offres et deals"
          )}
        </p>
        <div className="space-y-2 text-sm text-muted">
          <p>
            {isRTL ? "جرب:" : "Essayez :"}
          </p>
          <ul className="space-y-1">
            <li>
              {isRTL ? "• كلمات مختلفة" : "• D'autres mots-clés"}
            </li>
            <li>
              {isRTL ? "• إزالة بعض المرشحات" : "• Supprimer certains filtres"}
            </li>
            <li>
              {isRTL ? "• البحث في جميع الفئات" : "• Rechercher dans toutes les catégories"}
            </li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Grid */}
      <div className="space-y-4">
        {deals.map(deal => (
          <DealCard 
            key={deal.id} 
            deal={deal} 
            locale={locale}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-6 border-t border-token">
          {/* Results Info */}
          <div className="text-sm text-muted">
            {isRTL ? (
              <>
                عرض {((page - 1) * 20) + 1} إلى {Math.min(page * 20, total)} من {total} نتائج
              </>
            ) : (
              <>
                Affichage de {((page - 1) * 20) + 1} à {Math.min(page * 20, total)} sur {total} résultats
              </>
            )}
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center gap-2">
            {/* Previous Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => updatePage(page - 1)}
              disabled={page === 1}
              className="flex items-center gap-1"
            >
              <ChevronLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              {isRTL ? "التالي" : "Précédent"}
            </Button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {getPageNumbers().map((pageNum, index) => (
                <div key={index}>
                  {pageNum === '...' ? (
                    <span className="px-2 py-1 text-muted">...</span>
                  ) : (
                    <Button
                      variant={pageNum === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => updatePage(pageNum as number)}
                      className={`w-8 h-8 p-0 ${
                        pageNum === page 
                          ? 'bg-gradient-to-r from-brand-blue to-brand-teal text-white' 
                          : ''
                      }`}
                    >
                      {pageNum}
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Next Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => updatePage(page + 1)}
              disabled={page === totalPages}
              className="flex items-center gap-1"
            >
              {isRTL ? "السابق" : "Suivant"}
              <ChevronRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
