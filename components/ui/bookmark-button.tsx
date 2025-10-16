"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  dealId: string;
  initialBookmarked?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onToggle?: (bookmarked: boolean) => void;
};

export function BookmarkButton({ 
  dealId, 
  initialBookmarked = false, 
  size = 'sm',
  className,
  onToggle 
}: Props) {
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    if (isLoading) return;

    setIsLoading(true);
    
    try {
      const response = await fetch(`/api/deals/${dealId}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to toggle bookmark');
      }

      const result = await response.json();
      setIsBookmarked(result.isBookmarked);
      onToggle?.(result.isBookmarked);
      
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      // Revert state on error
      setIsBookmarked(!isBookmarked);
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={cn(
        'flex items-center justify-center rounded-full transition-all duration-200',
        'hover:scale-105 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        isBookmarked 
          ? 'bg-brand-gold text-white shadow-lg' 
          : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white',
        sizeClasses[size],
        className
      )}
      title={isBookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      aria-label={isBookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
    >
      {isBookmarked ? (
        <BookmarkCheck className={cn('fill-current', iconSizes[size])} />
      ) : (
        <Bookmark className={iconSizes[size]} />
      )}
    </button>
  );
}
