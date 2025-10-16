import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { AlertsManager } from '@/components/profile/alerts-manager';
import { Card } from '@/components/ui/card';
import { Bell } from 'lucide-react';
import Link from 'next/link';

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function AlertsPage({ params }: Props) {
  const { locale, id: userId } = await params;
  const isRTL = locale === "ar";

  // Get user profile
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true
    }
  });

  if (!user) {
    notFound();
  }

  // Get user's alerts
  const alerts = await prisma.alert.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });

  const serializedAlerts = alerts.map(alert => ({
    ...alert,
    createdAt: alert.createdAt.toISOString(),
    lastRunAt: alert.lastRunAt ? alert.lastRunAt.toISOString() : null,
  }));

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-8 h-8 text-brand-blue" />
            <h1 className="text-3xl font-bold text-token">
              {isRTL ? 'تنبيهات الكلمات المفتاحية' : 'Alertes par mots-clés'}
            </h1>
          </div>
          <p className="text-muted">
            {isRTL 
              ? 'أنشئ تنبيهات لتصلك إشعارات عند نشر صفقات جديدة تتطابق مع كلماتك المفتاحية'
              : 'Créez des alertes pour être notifié quand de nouveaux deals correspondent à vos mots-clés'
            }
          </p>
        </div>

        {/* Back to profile */}
        <div className="mb-6">
          <Link 
            href={`/${locale}/profile/${userId}`}
            className="inline-flex items-center gap-2 text-brand-blue hover:text-brand-teal transition-colors"
          >
            <span>←</span>
            <span>
              {isRTL ? 'العودة إلى الملف الشخصي' : 'Retour au profil'}
            </span>
          </Link>
        </div>

        {/* Alerts Manager */}
          <AlertsManager 
            userId={userId}
            initialAlerts={serializedAlerts}
            locale={locale}
          />
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale, id: userId } = await params;
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true
    }
  });

  if (!user) {
    return {
      title: 'Utilisateur introuvable',
      description: 'Cet utilisateur n\'existe pas.'
    };
  }

  const displayName = user.profile?.displayName || user.email?.split('@')[0] || 'Utilisateur';
  const title = `Alertes de ${displayName} - MaroDeals`;
  const description = `Gérez les alertes par mots-clés de ${displayName} sur MaroDeals.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website'
    }
  };
}
