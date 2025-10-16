/**
 * Server-side authentication guards
 */

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Require authentication for a route
 * Redirects to signin if not authenticated
 */
export async function requireAuth(locale: string, redirectTo?: string) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    const redirectPath = redirectTo || `/${locale}/signin`
    const withRedirect = redirectTo ? `${redirectPath}?redirect=${redirectTo}` : redirectPath
    redirect(withRedirect)
  }

  return user
}

/**
 * Redirect if already authenticated
 * Useful for signin/signup pages
 */
export async function redirectIfAuthenticated(locale: string, redirectTo?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect(redirectTo || `/${locale}/`)
  }
}

/**
 * Get current user or null
 */
export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

