"use client";

import DealCard from "@/components/deals/deal-card";
import { DealCardSkeleton } from "@/components/deal-card-skeleton";

export function DealsGrid({
  items = [],
  loading = false,
  locale,
}: {
  items?: any[];
  loading?: boolean;
  locale?: string;
}) {
  if (loading) {
    return (
      <div className="space-y-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <DealCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="text-sm text-white/70 border border-white/10 rounded-xl p-6">
        Aucun deal pour le moment. Essayez d'ajuster les filtres ou{" "}
        <a className="underline" href="/fr/submit">postez un deal</a>.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {items.map((d: any, i: number) => (
        <DealCard key={d?.id ?? i} deal={d} locale={locale} />
      ))}
    </div>
  );
}

export default DealsGrid;