/**
 * Server-side authentication guards
 * 
 * Unified authentication guards to prevent redirect loops
 * and provide consistent auth checks across the app.
 */

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Safely decode and validate the "next" parameter
 * Prevents redirect loops and external redirects
 */
export function safeNext(nextParam: string | null | undefined, locale: string): string {
  const fallback = `/${locale}`;
  
  if (!nextParam) return fallback;
  
  let decoded = "";
  try {
    decoded = decodeURIComponent(nextParam);
  } catch {
    return fallback;
  }
  
  // Must be a relative path (no absolute URLs)
  if (!decoded.startsWith("/")) return fallback;
  
  // Avoid redirecting back to auth pages (prevent loops)
  if (decoded.startsWith(`/${locale}/auth/`)) return fallback;
  
  return decoded;
}

/**
 * Require authenticated user or redirect to sign-in
 * Server-only guard for protected pages
 */
export async function requireUserOrRedirect(locale: string, nextPath?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  
  if (!user) {
    const next = encodeURIComponent(nextPath ?? `/${locale}/submit`);
    redirect(`/${locale}/auth/sign-in?next=${next}`);
  }
  
  return user;
}

/**
 * Redirect if user is already authenticated
 * Used on auth pages (sign-in, sign-up)
 */
export async function redirectIfAuthenticated(locale: string, nextParam?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  
  if (user) {
    const next = safeNext(nextParam, locale);
    redirect(next);
  }
}

