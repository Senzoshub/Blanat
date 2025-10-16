"use client";

// NOTE: Client component – do not import Node APIs here.
import { useEffect, useRef } from "react";

/**
 * Client Component for Cloudflare Turnstile CAPTCHA
 * 
 * The siteKey prop comes from the server wrapper (TurnstileServer) 
 * which reads NEXT_PUBLIC_TURNSTILE_SITE_KEY from environment variables.
 */
type Props = {
  siteKey: string;
  onVerify?: (token: string) => void;
  theme?: "light" | "dark" | "auto";
  className?: string;
};

export default function TurnstileWidget({ siteKey, onVerify, theme, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If no siteKey provided, don't render Turnstile
    if (!siteKey) return;
    
    if (!containerRef.current) return;

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.turnstile && containerRef.current) {
        window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          callback: onVerify,
          theme: theme || "auto",
        });
      }
    };

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [onVerify, siteKey, theme]);

  // Fallback if no siteKey configured
  if (!siteKey) {
    return <div className={className}>Turnstile non configuré</div>;
  }

  return <div ref={containerRef} className={className} />;
}

declare global {
  interface Window {
    turnstile: any
  }
}

