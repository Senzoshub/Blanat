"use client";

import { cn } from "@/lib/utils";
import { getBadgeLevel, getBadgeColor, getBadgeEmoji, getBadgeDisplayName } from "@/lib/karma";

type Props = {
  karma: number;
  locale?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
};

export function UserBadge({ karma, locale = 'fr', size = 'sm', showText = true, className }: Props) {
  const badge = getBadgeLevel(karma);
  const colorClasses = getBadgeColor(badge);
  const emoji = getBadgeEmoji(badge);
  const displayName = getBadgeDisplayName(badge, locale);

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5'
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        colorClasses,
        sizeClasses[size],
        className
      )}
      title={`${displayName} (${karma} karma)`}
    >
      <span className="text-xs" aria-hidden="true">
        {emoji}
      </span>
      {showText && (
        <span className="whitespace-nowrap">
          {displayName}
        </span>
      )}
    </span>
  );
}

// Compact version for inline use
export function UserBadgeCompact({ karma, locale = 'fr', className }: Omit<Props, 'size' | 'showText'>) {
  const badge = getBadgeLevel(karma);
  const colorClasses = getBadgeColor(badge);
  const emoji = getBadgeEmoji(badge);

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center w-5 h-5 rounded-full border text-xs font-medium',
        colorClasses,
        className
      )}
      title={`${getBadgeDisplayName(badge, locale)} (${karma} karma)`}
    >
      {emoji}
    </span>
  );
}
