"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Filter, 
  X, 
  ChevronDown,
  Minus,
  Plus
} from "lucide-react";

type Category = { id: string; name: string; slug: string };
type Merchant = { id: string; name: string; slug: string };

type Props = {
  categories: Category[];
  merchants: Merchant[];
  currentFilters: {
    query?: string;
    category?: string;
    merchant?: string;
    minPrice?: number;
    maxPrice?: number;
    orderBy?: string;
    page?: number;
  };
  locale: string;
};

export function SearchFilters({ categories, merchants, currentFilters, locale }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    category: currentFilters.category || '',
    merchant: currentFilters.merchant || '',
    minPrice: currentFilters.minPrice?.toString() || '',
    maxPrice: currentFilters.maxPrice?.toString() || '',
    orderBy: currentFilters.orderBy || 'hot'
  });

  const isRTL = locale === "ar";
  const hasActiveFilters = currentFilters.category || currentFilters.merchant || 
    currentFilters.minPrice || currentFilters.maxPrice || currentFilters.orderBy !== 'hot';

  const updateFilter = (key: string, value: string) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    
    // Keep current query
    if (currentFilters.query) {
      params.set('q', currentFilters.query);
    }

    // Add filters
    if (localFilters.category) {
      params.set('category', localFilters.category);
    }
    if (localFilters.merchant) {
      params.set('merchant', localFilters.merchant);
    }
    if (localFilters.minPrice) {
      params.set('minPrice', localFilters.minPrice);
    }
    if (localFilters.maxPrice) {
      params.set('maxPrice', localFilters.maxPrice);
    }
    if (localFilters.orderBy !== 'hot') {
      params.set('orderBy', localFilters.orderBy);
    }

    // Reset to first page when filters change
    params.set('page', '1');

    router.push(`/${locale}/search?${params.toString()}`);
    setShowFilters(false);
  };

  const clearFilters = () => {
    const params = new URLSearchParams();
    if (currentFilters.query) {
      params.set('q', currentFilters.query);
    }
    router.push(`/${locale}/search?${params.toString()}`);
  };

  const incrementPrice = (field: 'minPrice' | 'maxPrice') => {
    const current = parseInt(localFilters[field]) || 0;
    const increment = current < 1000 ? 100 : current < 10000 ? 500 : 1000;
    updateFilter(field, (current + increment).toString());
  };

  const decrementPrice = (field: 'minPrice' | 'maxPrice') => {
    const current = parseInt(localFilters[field]) || 0;
    const decrement = current <= 1000 ? 100 : current <= 10000 ? 500 : 1000;
    updateFilter(field, Math.max(0, current - decrement).toString());
  };

  return (
    <div className="space-y-4">
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden">
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant="outline"
          className="w-full justify-between"
        >
          <span className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            {isRTL ? "المرشحات" : "Filtres"}
            {hasActiveFilters && (
              <span className="bg-brand-blue text-white text-xs px-2 py-0.5 rounded-full">
                {[currentFilters.category, currentFilters.merchant, 
                  currentFilters.minPrice, currentFilters.maxPrice, 
                  currentFilters.orderBy !== 'hot' ? 'sort' : null].filter(Boolean).length}
              </span>
            )}
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </Button>
      </div>

      {/* Filters Panel */}
      <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-token">
                {isRTL ? "المرشحات النشطة" : "Filtres actifs"}
              </h3>
              <Button
                onClick={clearFilters}
                variant="ghost"
                size="sm"
                className="text-xs text-muted hover:text-token"
              >
                <X className="w-3 h-3 mr-1" />
                {isRTL ? "مسح الكل" : "Tout effacer"}
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentFilters.category && (
                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-brand-blue/10 text-brand-blue rounded-full">
                  {categories.find(c => c.slug === currentFilters.category)?.name}
                  <button
                    onClick={() => updateFilter('category', '')}
                    className="hover:bg-brand-blue/20 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {currentFilters.merchant && (
                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-brand-teal/10 text-brand-teal rounded-full">
                  {merchants.find(m => m.slug === currentFilters.merchant)?.name}
                  <button
                    onClick={() => updateFilter('merchant', '')}
                    className="hover:bg-brand-teal/20 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {(currentFilters.minPrice || currentFilters.maxPrice) && (
                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-brand-gold/10 text-brand-gold rounded-full">
                  {currentFilters.minPrice || 0} - {currentFilters.maxPrice || '∞'} MAD
                  <button
                    onClick={() => {
                      updateFilter('minPrice', '');
                      updateFilter('maxPrice', '');
                    }}
                    className="hover:bg-brand-gold/20 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-token mb-2">
            {isRTL ? "الفئة" : "Catégorie"}
          </label>
          <select
            value={localFilters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="w-full p-2 text-sm bg-card border border-token rounded-lg text-token focus:outline-none focus:ring-2 focus:ring-brand-gold"
          >
            <option value="">
              {isRTL ? "جميع الفئات" : "Toutes les catégories"}
            </option>
            {categories.map(category => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Merchant Filter */}
        <div>
          <label className="block text-sm font-medium text-token mb-2">
            {isRTL ? "التاجر" : "Marchand"}
          </label>
          <select
            value={localFilters.merchant}
            onChange={(e) => updateFilter('merchant', e.target.value)}
            className="w-full p-2 text-sm bg-card border border-token rounded-lg text-token focus:outline-none focus:ring-2 focus:ring-brand-gold"
          >
            <option value="">
              {isRTL ? "جميع التجار" : "Tous les marchands"}
            </option>
            {merchants.map(merchant => (
              <option key={merchant.id} value={merchant.slug}>
                {merchant.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-sm font-medium text-token mb-2">
            {isRTL ? "نطاق السعر (MAD)" : "Prix (MAD)"}
          </label>
          <div className="space-y-3">
            {/* Min Price */}
            <div>
              <label className="block text-xs text-muted mb-1">
                {isRTL ? "الحد الأدنى" : "Minimum"}
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => decrementPrice('minPrice')}
                  className="p-1 rounded border border-token hover:bg-surface"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="number"
                  value={localFilters.minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  placeholder="0"
                  className="flex-1 p-2 text-sm bg-card border border-token rounded text-token focus:outline-none focus:ring-2 focus:ring-brand-gold"
                />
                <button
                  onClick={() => incrementPrice('minPrice')}
                  className="p-1 rounded border border-token hover:bg-surface"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-xs text-muted mb-1">
                {isRTL ? "الحد الأقصى" : "Maximum"}
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => decrementPrice('maxPrice')}
                  className="p-1 rounded border border-token hover:bg-surface"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="number"
                  value={localFilters.maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  placeholder="∞"
                  className="flex-1 p-2 text-sm bg-card border border-token rounded text-token focus:outline-none focus:ring-2 focus:ring-brand-gold"
                />
                <button
                  onClick={() => incrementPrice('maxPrice')}
                  className="p-1 rounded border border-token hover:bg-surface"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sort Order */}
        <div>
          <label className="block text-sm font-medium text-token mb-2">
            {isRTL ? "ترتيب حسب" : "Trier par"}
          </label>
          <select
            value={localFilters.orderBy}
            onChange={(e) => updateFilter('orderBy', e.target.value)}
            className="w-full p-2 text-sm bg-card border border-token rounded-lg text-token focus:outline-none focus:ring-2 focus:ring-brand-gold"
          >
            <option value="hot">
              {isRTL ? "الأكثر شعبية" : "Plus populaires"}
            </option>
            <option value="new">
              {isRTL ? "الأحدث" : "Plus récents"}
            </option>
            <option value="price_asc">
              {isRTL ? "السعر: من الأقل للأعلى" : "Prix: croissant"}
            </option>
            <option value="price_desc">
              {isRTL ? "السعر: من الأعلى للأقل" : "Prix: décroissant"}
            </option>
          </select>
        </div>

        {/* Apply Filters Button */}
        <Button
          onClick={applyFilters}
          className="w-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift"
        >
          {isRTL ? "تطبيق المرشحات" : "Appliquer les filtres"}
        </Button>
      </div>
    </div>
  );
}