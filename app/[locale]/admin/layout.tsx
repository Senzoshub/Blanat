import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Shield, Package, MessageSquare, BarChart3 } from "lucide-react";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AdminLayout({ children, params }: Props) {
  const { locale } = await params;

  // Check authentication
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/sign-in?next=${encodeURIComponent(`/${locale}/admin`)}`);
  }

  // Check user role (MOD or ADMIN)
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true, email: true },
  });

  if (!dbUser || (dbUser.role !== "MODERATOR" && dbUser.role !== "ADMIN")) {
    redirect(`/${locale}`);
  }

  const isAdmin = dbUser.role === "ADMIN";

  return (
    <div className="min-h-screen bg-[color:var(--bg)]">
      {/* Admin Header */}
      <div className="border-b border-white/10 bg-[color:var(--surface)]">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Panel Admin</h1>
                <p className="text-sm text-white/60">
                  {isAdmin ? "Administrateur" : "Modérateur"}
                </p>
              </div>
            </div>

            <Link
              href={`/${locale}`}
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              ← Retour au site
            </Link>
          </div>
        </div>
      </div>

      {/* Admin Navigation */}
      <div className="border-b border-white/10 bg-[color:var(--surface)]">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex gap-1">
            <Link
              href={`/${locale}/admin/deals`}
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium hover:bg-white/5 border-b-2 border-transparent hover:border-brand-gold transition-all"
            >
              <Package className="w-4 h-4" />
              Deals
            </Link>
            <Link
              href={`/${locale}/admin/comments`}
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium hover:bg-white/5 border-b-2 border-transparent hover:border-brand-gold transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              Commentaires
            </Link>
            {isAdmin && (
              <Link
                href={`/${locale}/admin/stats`}
                className="flex items-center gap-2 px-4 py-3 text-sm font-medium hover:bg-white/5 border-b-2 border-transparent hover:border-brand-gold transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                Statistiques
              </Link>
            )}
          </nav>
        </div>
      </div>

      {/* Admin Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">{children}</div>
    </div>
  );
}

