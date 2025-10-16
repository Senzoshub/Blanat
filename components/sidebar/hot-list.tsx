"use client";

import Link from "next/link";
import { TemperaturePill } from "@/components/deals/temperature-pill";

type Deal = {
  id: string;
  title: string;
  priceMAD: number;
  originalMAD?: number | null;
  imageUrl?: string;
  temperature: number;
  hotScore: number;
  createdAt: string | Date;
  merchant: {
    name: string;
    slug: string;
  } | null;
  category: {
    name: string;
    slug: string;
  };
  _count: {
    votes: number;
    comments: number;
  };
};

type Props = {
  deals: Deal[];
  locale: string;
  title: string;
};

export function HotList({ items = [] as any[], deals, locale, title }: Props & { items?: any[] }) {
  const isRTL = locale === "ar";
  const dataToRender = deals || items;

  if (dataToRender.length === 0) {
    return (
      <div className="card p-4">
        <h3 className="font-semibold mb-3">Deals les + hot</h3>
        <p className="text-muted text-sm">
          {isRTL ? "لا توجد صفقات شائعة" : "Aucune offre populaire"}
        </p>
      </div>
    );
  }

  return (
    <div className="card p-4">
      <h3 className="font-semibold mb-3">Deals les + hot</h3>
      <ul className="space-y-3">
        {dataToRender.map((it, i) => (
          <li key={it?.id ?? i} className="flex items-center gap-3">
            <img src={it?.imageUrl ?? "/placeholder.png"} alt="" className="w-14 h-14 rounded-lg object-cover bg-card border border-token" />
            <div className="min-w-0">
              <div className="truncate text-sm">{it?.title ?? "—"}</div>
              <div className="text-muted text-xs">{it?.merchant?.name ?? ""}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HotList;
