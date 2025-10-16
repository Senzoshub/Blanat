"use client";

import { useEffect, useRef, useState } from 'react';

interface TurnstileProps {
  siteKey?: string;
  onVerify?: (token: string) => void;
  onError?: (error: string) => void;
  onExpire?: () => void;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact';
  className?: string;
  locale?: string;
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: any) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
      getResponse: (widgetId: string) => string | undefined;
    };
  }
}

export function Turnstile({
  siteKey,
  onVerify,
  onError,
  onExpire,
  theme = 'auto',
  size = 'normal',
  className = '',
  locale = 'en'
}: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get site key from environment or prop
  const actualSiteKey = siteKey || (typeof window !== 'undefined' ? 
    (window as any).TURNSTILE_SITE_KEY : null);

  useEffect(() => {
    // Skip if no site key
    if (!actualSiteKey) {
      console.warn('Turnstile: No site key provided');
      return;
    }

    // Skip if already loaded
    if (window.turnstile) {
      renderTurnstile();
      return;
    }

    // Load Turnstile script
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      setIsLoaded(true);
      renderTurnstile();
    };
    
    script.onerror = () => {
      setError('Failed to load Turnstile script');
      onError?.('Failed to load Turnstile script');
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    };
  }, [actualSiteKey]);

  const renderTurnstile = () => {
    if (!containerRef.current || !window.turnstile || !actualSiteKey) {
      return;
    }

    try {
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: actualSiteKey,
        theme,
        size,
        language: locale,
        callback: (token: string) => {
          onVerify?.(token);
        },
        'error-callback': (error: string) => {
          setError(error);
          onError?.(error);
        },
        'expired-callback': () => {
          onExpire?.();
        },
        'timeout-callback': () => {
          setError('Turnstile verification timed out');
          onError?.('Verification timed out');
        }
      });
    } catch (err) {
      console.error('Error rendering Turnstile:', err);
      setError('Failed to render Turnstile widget');
      onError?.('Failed to render Turnstile widget');
    }
  };

  const reset = () => {
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  };

  const getToken = (): string | undefined => {
    if (widgetIdRef.current && window.turnstile) {
      return window.turnstile.getResponse(widgetIdRef.current);
    }
    return undefined;
  };

  // Expose methods via ref (if needed)
  useEffect(() => {
    if (containerRef.current) {
      (containerRef.current as any).reset = reset;
      (containerRef.current as any).getToken = getToken;
    }
  }, []);

  if (!actualSiteKey) {
    return null; // Don't render if no site key
  }

  if (error) {
    return (
      <div className={`text-red-500 text-sm ${className}`}>
        {error}
      </div>
    );
  }

  return (
    <div className={className}>
      <div ref={containerRef} />
      {!isLoaded && (
        <div className="text-muted text-sm">
          Loading verification...
        </div>
      )}
    </div>
  );
}

// Hook for using Turnstile
export function useTurnstile() {
  const [token, setToken] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);

  const handleVerify = (newToken: string) => {
    setToken(newToken);
    setIsVerified(true);
  };

  const handleError = (error: string) => {
    console.error('Turnstile error:', error);
    setToken(null);
    setIsVerified(false);
  };

  const handleExpire = () => {
    setToken(null);
    setIsVerified(false);
  };

  const reset = () => {
    setToken(null);
    setIsVerified(false);
  };

  return {
    token,
    isVerified,
    handleVerify,
    handleError,
    handleExpire,
    reset
  };
}
