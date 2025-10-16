import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getUserKarmaStats } from '@/lib/karma';
import { UserBadge } from '@/components/ui/user-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  TrendingUp, 
  MessageCircle, 
  Calendar,
  ArrowUp,
  ArrowDown,
  Star,
  Clock,
  BookmarkCheck,
  Bell
} from 'lucide-react';
import Link from 'next/link';

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ProfilePage({ params }: Props) {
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

  // Get karma stats
  const karmaStats = await getUserKarmaStats(userId);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <Card className="p-8 mb-6">
          <div className={`flex items-center gap-6 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
            {/* Avatar */}
            <div className="flex-shrink-0">
              <Avatar className="w-24 h-24">
                <AvatarImage src={user.profile?.avatarUrl || undefined} alt={user.profile?.displayName || user.email} />
                <AvatarFallback className="text-2xl">
                  {(user.profile?.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-token">
                  {user.profile?.displayName || user.email?.split('@')[0] || 'Utilisateur'}
                </h1>
                <UserBadge 
                  karma={karmaStats.karma} 
                  locale={locale}
                  size="md"
                />
              </div>
              
              <p className="text-muted mb-4">
                {user.profile?.bio || (isRTL ? 'عضو في مجتمع MaroDeals' : 'Membre de la communauté MaroDeals')}
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-muted">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {isRTL ? 'انضم في' : 'Membre depuis'} {new Date(user.createdAt).toLocaleDateString(locale)}
                </span>
                {user.profile?.location && (
                  <span className="flex items-center gap-1">
                    <span aria-hidden="true">📍</span>
                    {user.profile.location}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex-shrink-0">
              <Button variant="outline" className="px-3 py-1 text-sm">
                {isRTL ? 'متابعة' : 'Suivre'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-6 text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-brand-blue/10 rounded-xl mx-auto mb-3">
              <Trophy className="w-6 h-6 text-brand-blue" />
            </div>
            <div className="text-2xl font-bold text-token mb-1">
              {karmaStats.karma}
            </div>
            <div className="text-sm text-muted">
              {isRTL ? 'كارما' : 'Karma'}
            </div>
          </Card>

          <Card className="p-6 text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-brand-teal/10 rounded-xl mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-brand-teal" />
            </div>
            <div className="text-2xl font-bold text-token mb-1">
              {karmaStats.dealsCount}
            </div>
            <div className="text-sm text-muted">
              {isRTL ? 'صفقات' : 'Deals'}
            </div>
          </Card>

          <Card className="p-6 text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-brand-gold/10 rounded-xl mx-auto mb-3">
              <MessageCircle className="w-6 h-6 text-brand-gold" />
            </div>
            <div className="text-2xl font-bold text-token mb-1">
              {karmaStats.commentsCount}
            </div>
            <div className="text-sm text-muted">
              {isRTL ? 'تعليقات' : 'Commentaires'}
            </div>
          </Card>

          <Card className="p-6 text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-green-500/10 rounded-xl mx-auto mb-3">
              <ArrowUp className="w-6 h-6 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-token mb-1">
              {karmaStats.totalUpvotes}
            </div>
            <div className="text-sm text-muted">
              {isRTL ? 'تصويتات إيجابية' : 'Votes positifs'}
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold text-token mb-4">
            {isRTL ? 'الإجراءات السريعة' : 'Actions rapides'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href={`/${locale}/profile/${userId}/bookmarks`}
              className="flex items-center gap-3 p-4 bg-surface rounded-lg hover:bg-surface/80 transition-colors"
            >
              <div className="w-10 h-10 bg-brand-gold/10 rounded-lg flex items-center justify-center">
                <BookmarkCheck className="w-5 h-5 text-brand-gold" />
              </div>
              <div>
                <div className="font-medium text-token">
                  {isRTL ? 'المفضلة' : 'Mes favoris'}
                </div>
                <div className="text-sm text-muted">
                  {isRTL ? 'الصفقات المحفوظة' : 'Deals sauvegardés'}
                </div>
              </div>
            </Link>

            <Link
              href={`/${locale}/profile/${userId}/alerts`}
              className="flex items-center gap-3 p-4 bg-surface rounded-lg hover:bg-surface/80 transition-colors"
            >
              <div className="w-10 h-10 bg-brand-blue/10 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-brand-blue" />
              </div>
              <div>
                <div className="font-medium text-token">
                  {isRTL ? 'التنبيهات' : 'Mes alertes'}
                </div>
                <div className="text-sm text-muted">
                  {isRTL ? 'تنبيهات الكلمات المفتاحية' : 'Alertes par mots-clés'}
                </div>
              </div>
            </Link>
          </div>
        </Card>

        {/* Karma Breakdown */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold text-token mb-4">
            {isRTL ? 'تفصيل الكارما' : 'Détail du karma'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                +{karmaStats.totalUpvotes}
              </div>
              <div className="text-sm text-muted">
                {isRTL ? 'تصويتات إيجابية' : 'Votes positifs reçus'}
              </div>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-2xl font-bold text-red-600 dark:text-red-400 mb-1">
                -{karmaStats.totalDownvotes}
              </div>
              <div className="text-sm text-muted">
                {isRTL ? 'تصويتات سلبية' : 'Votes négatifs reçus'}
              </div>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                +{karmaStats.dealsCount * 5}
              </div>
              <div className="text-sm text-muted">
                {isRTL ? 'صفقات معتمدة' : 'Deals approuvés'}
              </div>
            </div>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-token mb-4">
            {isRTL ? 'النشاط الأخير' : 'Activité récente'}
          </h2>
          
          {karmaStats.recentActivity.length === 0 ? (
            <div className="text-center py-8 text-muted">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>
                {isRTL ? 'لا يوجد نشاط حديث' : 'Aucune activité récente'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {karmaStats.recentActivity.map((activity) => (
                <div key={`${activity.type}-${activity.id}`} className="flex items-center gap-4 p-4 bg-surface rounded-lg">
                  <div className="flex-shrink-0">
                    {activity.type === 'deal' ? (
                      <div className="w-10 h-10 bg-brand-blue/10 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-brand-blue" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-brand-gold/10 rounded-lg flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-brand-gold" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <Link 
                      href={`/${locale}/${activity.type === 'deal' ? 'deal' : 'comment'}/${activity.id}`}
                      className="block hover:text-brand-blue transition-colors"
                    >
                      <h3 className="font-medium text-token line-clamp-1">
                        {activity.title}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-2 text-sm text-muted mt-1">
                      <span>{activity.type === 'deal' ? (isRTL ? 'صفقة' : 'Deal') : (isRTL ? 'تعليق' : 'Commentaire')}</span>
                      <span>•</span>
                      <span>{new Date(activity.createdAt).toLocaleDateString(locale)}</span>
                      {activity.score !== 0 && (
                        <>
                          <span>•</span>
                          <span className={`flex items-center gap-1 ${activity.score > 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {activity.score > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                            {Math.abs(activity.score)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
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
  const title = `${displayName} - Profil - MaroDeals`;
  const description = `Profil de ${displayName} sur MaroDeals. Découvrez ses deals et commentaires.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile'
    }
  };
}
