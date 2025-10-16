"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Flag, 
  User, 
  Calendar,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  MessageCircle,
  TrendingUp
} from "lucide-react";
import Link from "next/link";

type Report = {
  id: string;
  reason: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string | Date;
  user: {
    email: string | null;
    profile: {
      displayName: string | null;
    } | null;
  } | null;
  deal: {
    id: string;
    title: string;
    status: string;
  } | null;
  comment: {
    id: string;
    body: string;
    status: string;
  } | null;
};

type Props = {
  reports: Report[];
  currentPage: number;
  totalPages: number;
  totalReports: number;
  currentStatus: string;
  locale: string;
};

const REASON_LABELS = {
  spam: 'Spam',
  inappropriate_content: 'Contenu inapproprié',
  fake_deal: 'Fausse offre',
  misleading: 'Trompeur',
  duplicate: 'Doublon',
  other: 'Autre'
} as const;

const AR_REASON_LABELS = {
  spam: 'مزعج',
  inappropriate_content: 'محتوى غير مناسب',
  fake_deal: 'عرض وهمي',
  misleading: 'مضلل',
  duplicate: 'مكرر',
  other: 'آخر'
} as const;

export function ReportsInbox({ 
  reports, 
  currentPage, 
  totalPages, 
  totalReports,
  currentStatus,
  locale 
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [processingReport, setProcessingReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isRTL = locale === "ar";
  const reasonLabels = isRTL ? AR_REASON_LABELS : REASON_LABELS;

  const handleResolve = async (reportId: string, action: 'resolve' | 'dismiss') => {
    setProcessingReport(reportId);
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/admin/reports/${reportId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action,
            resolved: action === 'resolve'
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `Failed to ${action} report`);
        }

        setSuccess(`Report ${action === 'resolve' ? 'résolu' : 'ignoré'} avec succès !`);
        
        // Refresh the page to show updated list
        setTimeout(() => {
          window.location.reload();
        }, 2000);

      } catch (err: any) {
        setError(err.message || 'Erreur lors du traitement du signalement');
      } finally {
        setProcessingReport(null);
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
            {isRTL ? 'صندوق الإبلاغات' : 'Boîte de réception des signalements'}
          </h1>
          <p className="text-muted">
            {isRTL 
              ? `${totalReports} إبلاغ ${currentStatus === 'resolved' ? 'محلول' : 'غير محلول'}`
              : `${totalReports} signalements ${currentStatus === 'resolved' ? 'résolus' : 'non résolus'}`
            }
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2">
          <Link
            href={`/${locale}/admin/reports?status=unresolved`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentStatus === 'unresolved'
                ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                : 'bg-surface border border-token hover:bg-surface/80'
            }`}
          >
            {isRTL ? 'غير محلول' : 'Non résolus'}
          </Link>
          <Link
            href={`/${locale}/admin/reports?status=resolved`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentStatus === 'resolved'
                ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                : 'bg-surface border border-token hover:bg-surface/80'
            }`}
          >
            {isRTL ? 'محلول' : 'Résolus'}
          </Link>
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

      {/* Reports List */}
      {reports.length === 0 ? (
        <Card className="p-12 text-center">
          <Flag className="w-16 h-16 mx-auto mb-4 text-muted opacity-50" />
          <h3 className="text-xl font-semibold text-token mb-2">
            {isRTL 
              ? `لا توجد إبلاغات ${currentStatus === 'resolved' ? 'محلولة' : 'غير محلولة'}`
              : `Aucun signalement ${currentStatus === 'resolved' ? 'résolu' : 'non résolu'}`
            }
          </h3>
          <p className="text-muted">
            {isRTL 
              ? 'جميع الإبلاغات تم حلها'
              : 'Tous les signalements ont été traités'
            }
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const reportType = report.deal ? 'deal' : report.comment ? 'comment' : 'unknown'
            const reporterName =
              report.user?.profile?.displayName ||
              report.user?.email ||
              (isRTL ? 'مستخدم مجهول' : 'Utilisateur anonyme')
            const createdLabel = new Date(report.createdAt).toLocaleDateString(locale)

            return (
              <Card key={report.id} className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Flag className="w-5 h-5 text-red-500" />
                          <Badge variant="destructive">
                            {reasonLabels[report.reason as keyof typeof reasonLabels] || report.reason}
                          </Badge>
                          <Badge variant="outline">
                            {reportType === 'deal'
                              ? (isRTL ? 'صفقة' : 'Deal')
                              : (isRTL ? 'تعليق' : 'Commentaire')}
                          </Badge>
                          <Badge variant="secondary">
                            {report.status === 'RESOLVED'
                              ? (isRTL ? 'محلول' : 'Résolu')
                              : (isRTL ? 'قيد المعالجة' : 'En attente')}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted mb-4">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{reporterName}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{createdLabel}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-surface p-4 rounded-lg">
                      <h4 className="font-medium text-token mb-2">
                        {isRTL ? 'المحتوى المبلغ عنه' : 'Contenu signalé'}
                      </h4>

                      {report.deal ? (
                        <div>
                          <h5 className="font-medium text-token mb-1">
                            {report.deal.title}
                          </h5>
                          <div className="flex items-center gap-2">
                            <Badge variant={report.deal.status === 'APPROVED' ? 'default' : 'secondary'}>
                              {report.deal.status}
                            </Badge>
                            <Link
                              href={`/${locale}/deal/${report.deal.id}`}
                              className="text-sm text-brand-blue hover:text-brand-teal"
                            >
                              {isRTL ? 'عرض الصفقة' : 'Voir le deal'}
                            </Link>
                          </div>
                        </div>
                      ) : report.comment ? (
                        <div>
                          <p className="text-sm text-muted line-clamp-2">
                            {report.comment.body}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant={report.comment.status === 'OK' ? 'default' : 'secondary'}>
                              {report.comment.status}
                            </Badge>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted">
                          {isRTL ? 'المحتوى غير متوفر' : 'Contenu non disponible'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {report.status === 'OPEN' && currentStatus === 'unresolved' ? (
                      <div className="space-y-2">
                        <Button
                          onClick={() => handleResolve(report.id, 'resolve')}
                          disabled={isPending || processingReport === report.id}
                          className="w-full gap-2 bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4" />
                          {isRTL ? 'حل' : 'Résoudre'}
                        </Button>

                        <Button
                          onClick={() => handleResolve(report.id, 'dismiss')}
                          disabled={isPending || processingReport === report.id}
                          variant="outline"
                          className="w-full gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          {isRTL ? 'تجاهل' : 'Ignorer'}
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Badge variant="default" className="gap-1">
                          <CheckCircle className="w-3 h-3" />
                          {isRTL ? 'تمت المعالجة' : 'Clôturé'}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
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
                href={`/${locale}/admin/reports?page=${pageNum}&status=${currentStatus}`}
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
