import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Flag, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Users,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function AdminDashboard({ params }: Props) {
  const { locale } = await params;
  const isRTL = locale === "ar";

  // Check if user is admin/moderator
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/sign-in?next=/${locale}/admin`);
  }

  // Get user role
  const userProfile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true }
  });

  if (!userProfile || !['MODERATOR', 'ADMIN'].includes(userProfile.role)) {
    redirect(`/${locale}/`);
  }

  // Get admin stats
  const [
    pendingDeals,
    totalReports,
    unresolvedReports,
    totalUsers,
    totalDeals,
    recentActivity
  ] = await Promise.all([
    prisma.deal.count({ where: { status: 'PENDING' } }),
    prisma.report.count(),
    prisma.report.count({ where: { status: 'OPEN' } }),
    prisma.user.count(),
    prisma.deal.count({ where: { status: 'APPROVED' } }),
    prisma.deal.findMany({
      where: { status: 'PENDING' },
      include: {
        user: { select: { email: true } },
        category: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    })
  ]);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-brand-blue" />
            <h1 className="text-3xl font-bold text-token">
              {isRTL ? 'لوحة الإدارة' : 'Tableau de bord administrateur'}
            </h1>
          </div>
          <p className="text-muted">
            {isRTL 
              ? 'إدارة المحتوى والمراجعة والإبلاغات'
              : 'Gestion du contenu, modération et signalements'
            }
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted">
                  {isRTL ? 'صفقات في الانتظار' : 'Deals en attente'}
                </p>
                <p className="text-2xl font-bold text-token">{pendingDeals}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <Link 
              href={`/${locale}/admin/moderation`}
              className="text-sm text-brand-blue hover:text-brand-teal mt-2 inline-block"
            >
              {isRTL ? 'مراجعة الآن' : 'Réviser maintenant'}
            </Link>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted">
                  {isRTL ? 'إجمالي الإبلاغات' : 'Total signalements'}
                </p>
                <p className="text-2xl font-bold text-token">{totalReports}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                <Flag className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
            <Link 
              href={`/${locale}/admin/reports`}
              className="text-sm text-brand-blue hover:text-brand-teal mt-2 inline-block"
            >
              {isRTL ? 'عرض الإبلاغات' : 'Voir les signalements'}
            </Link>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted">
                  {isRTL ? 'إبلاغات غير محلولة' : 'Signalements non résolus'}
                </p>
                <p className="text-2xl font-bold text-token">{unresolvedReports}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            {unresolvedReports > 0 && (
              <Badge variant="destructive" className="mt-2">
                {isRTL ? 'يتطلب انتباه' : 'Attention requise'}
              </Badge>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted">
                  {isRTL ? 'إجمالي المستخدمين' : 'Total utilisateurs'}
                </p>
                <p className="text-2xl font-bold text-token">{totalUsers}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-token mb-4">
              {isRTL ? 'إجراءات سريعة' : 'Actions rapides'}
            </h2>
            <div className="space-y-3">
              <Link
                href={`/${locale}/admin/moderation`}
                className="flex items-center gap-3 p-3 bg-surface rounded-lg hover:bg-surface/80 transition-colors"
              >
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-medium text-token">
                    {isRTL ? 'مراجعة الصفقات' : 'Modérer les deals'}
                  </div>
                  <div className="text-sm text-muted">
                    {isRTL ? 'موافقة أو رفض الصفقات المعلقة' : 'Approuver ou rejeter les deals en attente'}
                  </div>
                </div>
              </Link>

              <Link
                href={`/${locale}/admin/reports`}
                className="flex items-center gap-3 p-3 bg-surface rounded-lg hover:bg-surface/80 transition-colors"
              >
                <Flag className="w-5 h-5 text-red-600" />
                <div>
                  <div className="font-medium text-token">
                    {isRTL ? 'مراجعة الإبلاغات' : 'Examiner les signalements'}
                  </div>
                  <div className="text-sm text-muted">
                    {isRTL ? 'حل أو تجاهل الإبلاغات' : 'Résoudre ou ignorer les signalements'}
                  </div>
                </div>
              </Link>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold text-token mb-4">
              {isRTL ? 'النشاط الأخير' : 'Activité récente'}
            </h2>
            <div className="space-y-3">
              {recentActivity.length === 0 ? (
                <p className="text-muted text-center py-4">
                  {isRTL ? 'لا يوجد نشاط حديث' : 'Aucune activité récente'}
                </p>
              ) : (
                recentActivity.map((deal) => (
                  <div key={deal.id} className="flex items-center gap-3 p-3 bg-surface rounded-lg">
                    <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-token truncate">
                        {deal.title}
                      </div>
                      <div className="text-sm text-muted">
                        {deal.category.name} • {deal.user.email}
                      </div>
                    </div>
                    <Badge variant="outline">
                      {isRTL ? 'في الانتظار' : 'En attente'}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
