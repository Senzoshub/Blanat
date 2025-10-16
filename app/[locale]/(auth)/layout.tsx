/**
 * Layout for authentication pages (route group)
 * 
 * This layout wraps pages in the (auth) route group:
 * - /signin (or /auth/sign-in)
 * - /signup (or /auth/sign-up)
 * - /forgot-password
 * - /account
 * 
 * Note: Route groups like (auth) don't affect the URL structure.
 * They're only used for organization and shared layouts.
 */

type Props = {
  children: React.ReactNode;
};

export default function AuthGroupLayout({ children }: Props) {
  // Minimal layout - just pass through children
  // You can add auth-specific UI here if needed (e.g., auth banner, different nav)
  return <>{children}</>;
}

