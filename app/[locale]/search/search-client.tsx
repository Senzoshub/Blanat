"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Search as SearchIcon,
  Filter,
  Loader2,
  AlertCircle,
  Package,
  MapPin,
  Tag as TagIcon,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Merchant = {
  id: string;
  name: string;
  slug: string;
};

type SearchResult = {
  id: string;
  title: string;
  description: string;
  priceMAD: number;
  originalMAD?: number;
  temperature: number;
  city?: string;
  tags: string[];
  createdAt: string;
};

type Props = {
  locale: string;
  initialQuery: string;
  initialCategory: string;
  initialMerchant: string;
  initialResults: SearchResult[];
  totalHits: number;
  categories: Category[];
  merchants: Merchant[];
  searchError: string | null;
};

export default function SearchClient({
  locale,
  initialQuery,
  initialCategory,
  initialMerchant,
  initialResults,
  totalHits,
  categories,
  merchants,
  searchError,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [merchant, setMerchant] = useState(initialMerchant);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("category", category);
    if (merchant) params.set("merchant", merchant);

    router.push(`/${locale}/search?${params.toString()}`);
  };

  const handleReset = () => {
    setQuery("");
    setCategory("");
    setMerchant("");
    router.push(`/${locale}/search`);
  };

  const hasActiveFilters = category || merchant;

  // Calculate discount
  const getDiscount = (original?: number, current?: number) => {
    if (!original || !current || original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Recherche</h1>
        <p className="text-white/60">
          Trouvez les meilleurs deals au Maroc
        </p>
      </div>

      {/* Search Bar */}
      <div className="card p-4 space-y-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder="Rechercher des deals..."
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold"
            />
          </div>
          <Button
            onClick={handleSearch}
            className="bg-gradient-to-r from-brand-blue to-brand-teal px-6"
          >
            <SearchIcon className="w-5 h-5 mr-2" />
            Rechercher
          </Button>
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            className={`border-white/10 ${hasActiveFilters ? "bg-brand-gold/20 border-brand-gold/30" : ""}`}
          >
            <Filter className="w-5 h-5" />
            {hasActiveFilters && (
              <span className="ml-2 px-1.5 py-0.5 rounded-full bg-brand-gold text-white text-xs">
                {(category ? 1 : 0) + (merchant ? 1 : 0)}
              </span>
            )}
          </Button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div className="space-y-2">
              <label className="text-sm font-medium">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand-gold"
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Marchand</label>
              <select
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand-gold"
              >
                <option value="">Tous les marchands</option>
                {merchants.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button onClick={handleSearch} className="flex-1">
                Appliquer les filtres
              </Button>
              <Button onClick={handleReset} variant="outline">
                Réinitialiser
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {searchError && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{searchError}</span>
        </div>
      )}

      {/* Results Header */}
      {(query || hasActiveFilters) && (
        <div className="flex items-center justify-between">
          <p className="text-white/60">
            {totalHits > 0 ? (
              <>
                <span className="font-semibold text-white">{totalHits}</span>{" "}
                résultat{totalHits > 1 ? "s" : ""} trouvé{totalHits > 1 ? "s" : ""}
              </>
            ) : (
              "Aucun résultat trouvé"
            )}
          </p>
        </div>
      )}

      {/* Results */}
      {initialResults.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {initialResults.map((result) => {
            const price = result.priceMAD / 100;
            const originalPrice = result.originalMAD
              ? result.originalMAD / 100
              : null;
            const discount = getDiscount(result.originalMAD, result.priceMAD);

            return (
              <a
                key={result.id}
                href={`/${locale}/deal/${result.id}`}
                className="card p-4 hover:shadow-lift transition-all block"
              >
                <div className="flex gap-4">
                  {/* Temperature */}
                  <div className="flex-shrink-0">
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center text-sm font-bold ${
                        result.temperature > 250
                          ? "bg-red-500/20 text-red-400"
                          : result.temperature > 120
                          ? "bg-orange-500/20 text-orange-400"
                          : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {result.temperature}°
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <h3 className="font-semibold text-lg line-clamp-2">
                      {result.title}
                    </h3>

                    <p className="text-sm text-white/60 line-clamp-2">
                      {result.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Price */}
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-bold text-brand-gold">
                          {price.toFixed(2)} MAD
                        </span>
                        {originalPrice && (
                          <>
                            <span className="text-sm text-white/40 line-through">
                              {originalPrice.toFixed(2)} MAD
                            </span>
                            {discount > 0 && (
                              <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30 text-xs font-medium">
                                -{discount}%
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      {/* City */}
                      {result.city && (
                        <div className="flex items-center gap-1 text-xs text-white/60">
                          <MapPin className="w-3 h-3" />
                          {result.city}
                        </div>
                      )}

                      {/* Age */}
                      <div className="flex items-center gap-1 text-xs text-white/60">
                        {formatDistanceToNow(new Date(result.createdAt), {
                          addSuffix: true,
                          locale: fr,
                        })}
                      </div>
                    </div>

                    {/* Tags */}
                    {result.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        {result.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full bg-white/10 border border-white/10 text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                        {result.tags.length > 3 && (
                          <span className="text-xs text-white/40">
                            +{result.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        (query || hasActiveFilters) && (
          <div className="card p-12 text-center">
            <SearchIcon className="w-16 h-16 mx-auto mb-4 text-white/20" />
            <h3 className="text-xl font-semibold mb-2">Aucun résultat</h3>
            <p className="text-white/60 mb-4">
              Essayez d'autres mots-clés ou ajustez vos filtres
            </p>
            <Button onClick={handleReset} variant="outline">
              Réinitialiser la recherche
            </Button>
          </div>
        )
      )}

      {/* Initial State */}
      {!query && !hasActiveFilters && (
        <div className="card p-12 text-center">
          <SearchIcon className="w-16 h-16 mx-auto mb-4 text-white/20" />
          <h3 className="text-xl font-semibold mb-2">
            Recherchez des deals
          </h3>
          <p className="text-white/60">
            Utilisez la barre de recherche ci-dessus pour trouver des deals
          </p>
        </div>
      )}
    </div>
  );
}

