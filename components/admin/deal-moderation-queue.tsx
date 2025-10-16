"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReportButton } from "@/components/ui/report-button";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Calendar,
  ExternalLink,
  TrendingUp,
  MessageCircle,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { formatMAD } from "@/helpers/format";

type Deal = {
  id: string;
  title: string;
  description: string;
  link: string;
  priceMAD: number;
  originalMAD: number | null;
  status: string;
  createdAt: string | Date;
  user: {
    email: string;
    profile: {
      displayName: string | null;
      karma: number;
    } | null;
  };
  category: {
    name: string;
    slug: string;
  };
  merchant: {
    name: string;
    slug: string;
  } | null;
  _count: {
    votes: number;
    comments: number;
  };
};

type Props = {
  deals: Deal[];
  currentPage: number;
  totalPages: number;
  totalDeals: number;
  locale: string;
};

export function DealModerationQueue({ 
  deals, 
  currentPage, 
  totalPages, 
  totalDeals,
  locale 
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [processingDeal, setProcessingDeal] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isRTL = locale === "ar";

  const handleModeration = async (dealId: string, action: 'approve' | 'reject') => {
    setProcessingDeal(dealId);
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/admin/deals/${dealId}/approve`, {
          method: action === 'approve' ? 'POST' : 'DELETE'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `Failed to ${action} deal`);
        }

        setSuccess(`Deal ${action === 'approve' ? 'approuvé' : 'rejeté'} avec succès !`);
        
        // Refresh the page to show updated list
        setTimeout(() => {
          window.location.reload();
        }, 2000);

      } catch (err: any) {
        setError(err.message || 'Erreur lors de la modération');
      } finally {
        setProcessingDeal(null);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link 
              href={`/${locale}/admin`}
              className="flex items-center gap-2 text-brand-blue hover:text-brand-teal transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                {isRTL ? 'العودة إلى لوحة الإدارة' : 'Retour au tableau de bord'}
              </span>
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-token">
            {isRTL ? 'مراجعة الصفقات' : 'Modération des deals'}
          </h1>
          <p className="text-muted">
            {isRTL 
              ? `${totalDeals} صفقة في انتظار المراجعة`
              : `${totalDeals} deals en attente de modération`
            }
          </p>
        </div>
      </div>

      {/* Messages */}
      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Deals List */}
      {deals.length === 0 ? (
        <Card className="p-12 text-center">
          <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500 opacity-50" />
          <h3 className="text-xl font-semibold text-token mb-2">
            {isRTL ? 'لا توجد صفقات للمراجعة' : 'Aucun deal à modérer'}
          </h3>
          <p className="text-muted">
            {isRTL 
              ? 'جميع الصفقات المعلقة تم مراجعتها'
              : 'Tous les deals en attente ont été traités'
            }
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {deals.map((deal) => (
            <Card key={deal.id} className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Deal Info */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-semibold text-token mb-2">
                        {deal.title}
                      </h3>
                      <p className="text-muted mb-4 line-clamp-3">
                        {deal.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted mb-4">
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          <span>{deal._count.votes} votes</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{deal._count.comments} commentaires</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(deal.createdAt).toLocaleDateString(locale)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <ReportButton
                      type="deal"
                      targetId={deal.id}
                      locale={locale}
                    />
                  </div>

                  {/* Price and Link */}
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-token">
                      {formatMAD(deal.priceMAD)}
                    </div>
                    {deal.originalMAD && (
                      <div className="text-lg text-muted line-through">
                        {formatMAD(deal.originalMAD)}
                      </div>
                    )}
                    <a
                      href={deal.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-brand-blue hover:text-brand-teal transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>
                        {isRTL ? 'عرض الصفقة' : 'Voir le deal'}
                      </span>
                    </a>
                  </div>

                  {/* Category and Merchant */}
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{deal.category.name}</Badge>
                    {deal.merchant && (
                      <Badge variant="secondary">{deal.merchant.name}</Badge>
                    )}
                  </div>
                </div>

                {/* Author Info and Actions */}
                <div className="space-y-4">
                  {/* Author */}
                  <div className="bg-surface p-4 rounded-lg">
                    <h4 className="font-medium text-token mb-2">
                      {isRTL ? 'المؤلف' : 'Auteur'}
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted" />
                        <span className="text-sm">
                          {deal.user.profile?.displayName || deal.user.email}
                        </span>
                      </div>
                      <div className="text-sm text-muted">
                        Karma: {deal.user.profile?.karma || 0}
                      </div>
                    </div>
                  </div>

                  {/* Moderation Actions */}
                  <div className="space-y-2">
                    <Button
                      onClick={() => handleModeration(deal.id, 'approve')}
                      disabled={isPending || processingDeal === deal.id}
                      className="w-full gap-2 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {isRTL ? 'موافقة' : 'Approuver'}
                    </Button>
                    
                    <Button
                      onClick={() => handleModeration(deal.id, 'reject')}
                      disabled={isPending || processingDeal === deal.id}
                      variant="outline"
                      className="w-full gap-2 border-red-500/40 text-red-400 hover:bg-red-500/10"
                    >
                      <XCircle className="w-4 h-4" />
                      {isRTL ? 'رفض' : 'Rejeter'}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const pageNum = Math.max(1, currentPage - 2) + i;
            if (pageNum > totalPages) return null;
            
            return (
              <Link
                key={pageNum}
                href={`/${locale}/admin/moderation?page=${pageNum}`}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pageNum === currentPage
                    ? 'bg-brand-blue text-white'
                    : 'bg-surface border border-token hover:bg-surface/80'
                }`}
              >
                {pageNum}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
