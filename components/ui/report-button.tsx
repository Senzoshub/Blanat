"use client";

import { useState } from "react";
import { Flag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ReportType = 'deal' | 'comment';
type ReportReason = 'spam' | 'inappropriate_content' | 'fake_deal' | 'misleading' | 'duplicate' | 'other';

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

type Props = {
  type: ReportType;
  targetId: string;
  locale?: string;
  size?: 'sm' | 'md';
  className?: string;
  onReport?: () => void;
};

export function ReportButton({ 
  type, 
  targetId, 
  locale = 'fr',
  size = 'sm',
  className,
  onReport 
}: Props) {
  const [isReporting, setIsReporting] = useState(false);
  const [reportingReason, setReportingReason] = useState<ReportReason | null>(null);

  const isRTL = locale === "ar";
  const reasonLabels = isRTL ? AR_REASON_LABELS : REASON_LABELS;

  const handleReport = async (reason: ReportReason) => {
    if (isReporting) return;

    setIsReporting(true);
    setReportingReason(reason);
    
    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          targetId,
          reason
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit report');
      }

      onReport?.();
      
    } catch (error) {
      console.error('Error submitting report:', error);
      // You might want to show a toast notification here
    } finally {
      setIsReporting(false);
      setReportingReason(null);
    }
  };

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5'
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`${sizeClasses[size]} p-0 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 ${className}`}
          disabled={isReporting}
          title={isRTL ? 'الإبلاغ عن المحتوى' : 'Signaler le contenu'}
        >
          {isReporting ? (
            <Loader2 className={`${iconSizes[size]} animate-spin`} />
          ) : (
            <Flag className={iconSizes[size]} />
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-48">
        {Object.entries(reasonLabels).map(([reason, label]) => (
          <DropdownMenuItem
            key={reason}
            onClick={() => handleReport(reason as ReportReason)}
            disabled={isReporting}
            className="cursor-pointer"
          >
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
