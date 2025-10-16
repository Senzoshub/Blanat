"use client";

import { Search, Database, Zap } from "lucide-react";

type Props = {
  query: string;
  total: number;
  searchMethod: 'meilisearch' | 'database';
  locale: string;
};

export function SearchHeader({ query, total, searchMethod, locale }: Props) {
  const isRTL = locale === "ar";

  return (
    <div className="mb-6">
      {/* Search Query Display */}
      {query && (
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-5 h-5 text-muted" />
          <h1 className="text-2xl font-bold text-token">
            {isRTL ? `نتائج البحث عن "${query}"` : `Résultats pour "${query}"`}
          </h1>
        </div>
      )}

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-muted">
            {total === 0 
              ? (isRTL ? "لا توجد نتائج" : "Aucun résultat trouvé")
              : total === 1
              ? (isRTL ? "نتيجة واحدة" : "1 résultat trouvé")
              : isRTL 
                ? `${total} نتائج`
                : `${total} résultats trouvés`
            }
          </span>

          {/* Search Method Indicator */}
          <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-surface border border-token">
            {searchMethod === 'meilisearch' ? (
              <>
                <Zap className="w-3 h-3 text-brand-gold" />
                <span className="text-token">
                  {isRTL ? "بحث سريع" : "Recherche rapide"}
                </span>
              </>
            ) : (
              <>
                <Database className="w-3 h-3 text-brand-blue" />
                <span className="text-token">
                  {isRTL ? "بحث في قاعدة البيانات" : "Recherche en base"}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Search Tips */}
        {query && total === 0 && (
          <div className="text-sm text-muted">
            {isRTL ? (
              <>
                جرب كلمات مختلفة أو{" "}
                <button 
                  onClick={() => window.location.href = `/${locale}/search`}
                  className="underline hover:text-token"
                >
                  إزالة المرشحات
                </button>
              </>
            ) : (
              <>
                Essayez d'autres mots ou{" "}
                <button 
                  onClick={() => window.location.href = `/${locale}/search`}
                  className="underline hover:text-token"
                >
                  supprimez les filtres
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
