"use client";

import { motion } from "framer-motion";
import { TemperaturePill } from "@/components/ui/temperature-pill";
import { MerchantBadge } from "./merchant-badge";
import { VoteWidget } from "@/components/ui/vote-widget";
import { BookmarkButton } from "@/components/ui/bookmark-button";
import { ReportButton } from "@/components/ui/report-button";
import { ArrowUpRight } from "lucide-react";
import { formatMAD, discount as calculateDiscount } from "@/helpers/format";

export type DealCardProps = {
  deal: any;
  locale?: string;
  isDetail?: boolean;
};

export function DealCard({ deal, locale, isDetail = false }: DealCardProps) {
  const price = deal.priceMAD ?? deal.price ?? 999;
  const originalPrice = deal.originalMAD ?? deal.originalPrice;
  const discountPercent = originalPrice ? calculateDiscount(originalPrice, price) : 0;
  const temperature = deal.temperature ?? deal.hotScore ?? 120;
  const merchantName = deal.merchant?.name || "Marchand";
  const isRTL = locale === "ar";
  
  // Vote data
  const userVote = deal.userVote || null;
  const ups = deal.ups || deal._count?.votes || 0;
  const downs = deal.downs || 0;
  
  // Bookmark data
  const isBookmarked = deal.isBookmarked || false;

  const hoverAnimation = isDetail ? undefined : { y: -2, transition: { duration: 0.15 } };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      whileHover={hoverAnimation}
      className="rounded-2xl bg-[color:var(--card)] border border-white/10 overflow-hidden hover:shadow-lift hover:border-white/15 transition-all duration-200">
      {/* Image (4:3 ratio) */}
      <div className="relative aspect-[4/3] bg-white/5">
        {deal.imageUrl ? (
          <img
            src={deal.imageUrl}
            alt={deal.title || "Image du deal"}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30" role="img" aria-label={isRTL ? "لا توجد صورة" : "Aucune image disponible"}>
            <span aria-hidden="true">📦</span>
          </div>
        )}
        
        {/* Temperature overlay */}
        <div className="absolute top-3 left-3">
          <TemperaturePill value={temperature} />
        </div>
        
        {/* Discount badge */}
        {discountPercent > 0 && (
          <div className={`absolute top-3 ${isRTL ? 'left-16' : 'right-16'}`}>
            <span className="px-2 py-1 rounded-lg bg-green-500/15 text-green-400 border border-green-500/30 text-xs font-bold" aria-label={`${discountPercent}% de réduction`}>
              -{discountPercent}%
            </span>
          </div>
        )}
        
        {/* Bookmark button */}
        <div className={`absolute top-3 ${isRTL ? 'left-3' : 'right-3'}`}>
          <BookmarkButton 
            dealId={deal.id} 
            initialBookmarked={isBookmarked}
            size="sm"
          />
        </div>
      </div>

      {/* Content */}
      <div className={`p-4 space-y-2 ${isRTL ? "text-right" : ""}`}>
        {/* Title with Vote Widget */}
        <div className={`flex items-start gap-3 ${isRTL ? "flex-row-reverse" : ""}`}>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[17px] md:text-[18px] leading-snug line-clamp-2">
              {deal.title || "Titre du deal"}
            </h3>
          </div>
          <VoteWidget
            dealId={deal.id}
            initial={userVote ?? 0}
          />
        </div>

        {/* Merchant */}
        <MerchantBadge name={merchantName} logo={deal.merchant?.logo} />

        {/* Price Row */}
        <div className={`flex items-baseline gap-2 ${isRTL ? "flex-row-reverse justify-end" : ""}`}>
          <span className="text-2xl font-bold text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatMAD(price)}
          </span>
          {originalPrice && originalPrice > price && (
            <span className="text-xs text-white/40 line-through relative top-[-1px]" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatMAD(originalPrice)}
            </span>
          )}
        </div>

        {/* Actions Row */}
        <div className={`flex items-center justify-between pt-2 ${isRTL ? "flex-row-reverse" : ""}`}>
          <div className={`flex items-center gap-3 text-xs text-white/60 ${isRTL ? "flex-row-reverse" : ""}`} role="group" aria-label={isRTL ? "إحصائيات الصفقة" : "Statistiques du deal"}>
            <span aria-label={`${deal.comments || 0} ${isRTL ? "تعليقات" : "commentaires"}`}>
              <span aria-hidden="true">💬</span> {deal.comments || 0}
            </span>
            <span aria-label={`${deal.views || 0} ${isRTL ? "مشاهدات" : "vues"}`}>
              <span aria-hidden="true">👁</span> {deal.views || 0}
            </span>
          </div>

          {/* Actions */}
          <div className={`flex items-center gap-2 ${isRTL ? "flex-row-reverse" : ""}`}>
            <a
              href={`/deals/${deal.id}`}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-brand-blue to-brand-teal text-white text-sm font-medium hover:shadow-lift focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--card)] transition-all ${isRTL ? "flex-row-reverse" : ""}`}
              aria-label={isRTL ? `عرض تفاصيل الصفقة ${deal.title}` : `Voir les détails du deal ${deal.title}`}
            >
              <span>{isRTL ? "عرض الصفقة" : "Voir le deal"}</span>
              <ArrowUpRight className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} aria-hidden="true" />
            </a>
            
            <ReportButton
              type="deal"
              targetId={deal.id}
              locale={locale}
              size="sm"
            />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default DealCard;
