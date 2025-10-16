"use client";

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Link from 'next/link';

const COOKIE_CONSENT_KEY = 'marodeals_cookie_consent';

/**
 * Cookie consent banner component
 * 
 * Shows a minimal banner at the bottom of the screen
 * Stores user consent in localStorage
 */
export function CookieConsent({ locale = 'fr' }: { locale?: string }) {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user has already given consent
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      // Show banner after a short delay (better UX)
      setTimeout(() => {
        setShowBanner(true);
      }, 1000);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    setShowBanner(false);
  };

  const declineCookies = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'declined');
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  const isRTL = locale === 'ar';

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 p-4 bg-[color:var(--card)] border-t border-white/10 shadow-lift`}
      role="dialog"
      aria-label={isRTL ? 'إشعار الكوكيز' : 'Cookie consent'}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {/* Message */}
          <div className="flex-1">
            <p className="text-sm text-[color:var(--text)] leading-relaxed">
              {isRTL ? (
                <>
                  نستخدم ملفات تعريف الارتباط (cookies) لتحسين تجربتك وتقديم محتوى
                  مخصص. باستخدامك لموقعنا، فإنك توافق على استخدامنا لملفات تعريف
                  الارتباط.{' '}
                  <Link
                    href="/ar/legal/privacy"
                    className="underline hover:text-brand-gold transition-colors"
                  >
                    اعرف المزيد
                  </Link>
                </>
              ) : (
                <>
                  Nous utilisons des cookies pour améliorer votre expérience et
                  fournir un contenu personnalisé. En utilisant notre site, vous
                  acceptez notre utilisation des cookies.{' '}
                  <Link
                    href="/fr/legal/privacy"
                    className="underline hover:text-brand-gold transition-colors"
                  >
                    En savoir plus
                  </Link>
                </>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={declineCookies}
              className="px-4 py-2 text-sm rounded-lg border border-white/10 hover:bg-white/5 transition-colors"
              aria-label={isRTL ? 'رفض' : 'Refuser'}
            >
              {isRTL ? 'رفض' : 'Refuser'}
            </button>
            <button
              onClick={acceptCookies}
              className="px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal text-white hover:shadow-lift transition-all"
              aria-label={isRTL ? 'قبول' : 'Accepter'}
            >
              {isRTL ? 'قبول' : 'Accepter'}
            </button>
            <button
              onClick={declineCookies}
              className="p-2 rounded-lg hover:bg-white/5 transition-colors"
              aria-label={isRTL ? 'إغلاق' : 'Fermer'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Check if user has given cookie consent
 */
export function hasCookieConsent(): boolean {
  if (typeof window === 'undefined') return false;
  const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
  return consent === 'accepted';
}

/**
 * Check if user has declined cookies
 */
export function hasCookieDeclined(): boolean {
  if (typeof window === 'undefined') return false;
  const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
  return consent === 'declined';
}

/**
 * Reset cookie consent (for testing)
 */
export function resetCookieConsent(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(COOKIE_CONSENT_KEY);
}

