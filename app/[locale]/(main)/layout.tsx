/**
 * Layout for main application pages (route group)
 * 
 * This layout wraps pages in the (main) route group:
 * - /hot
 * - /new
 * - /submit
 * - /search
 * - /deals/[id]
 * - /onboarding
 * 
 * Note: Route groups like (main) don't affect the URL structure.
 * They're only used for organization and shared layouts.
 */

type Props = {
  children: React.ReactNode;
};

export default function MainGroupLayout({ children }: Props) {
  // Minimal layout - just pass through children
  // You can add shared components here if needed (e.g., breadcrumbs, sidebar)
  return <>{children}</>;
}
