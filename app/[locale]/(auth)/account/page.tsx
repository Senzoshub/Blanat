import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/guards/auth'
import { AccountForm } from '@/components/auth/account-form'
import { AlertsList } from '@/components/alerts/alerts-list'
import { getTranslations } from 'next-intl/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params
  
  return {
    title: `${locale === 'fr' ? 'Mon compte' : 'حسابي'} - Morocco Deals`,
  }
}

export default async function AccountPage({ params }: PageProps) {
  const { locale } = await params

  // Server-side guard: require authentication
  const user = await requireAuth(locale, `/${locale}/account`)

  // Get user data from database
  const dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
    select: {
      id: true,
      email: true,
      username: true,
      avatarUrl: true,
      createdAt: true,
      _count: {
        select: {
          deals: true,
          votes: true,
          comments: true,
          alerts: true,
        },
      },
    },
  })

  // Get user alerts
  const alerts = await prisma.alert.findMany({
    where: { userId: dbUser?.id },
    orderBy: { createdAt: 'desc' },
  })

  if (!dbUser) {
    // Create user if doesn't exist (edge case)
    await prisma.user.create({
      data: {
        email: user.email!,
        username: user.user_metadata?.username || user.email!.split('@')[0],
      },
    })
    redirect(`/${locale}/account`)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {locale === 'fr' ? 'Mon compte' : 'حسابي'}
          </h1>
          <p className="text-muted-foreground">
            {locale === 'fr' 
              ? 'Gérez vos informations et préférences'
              : 'إدارة معلوماتك وتفضيلاتك'
            }
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">
                {dbUser._count.deals}
              </CardTitle>
              <CardDescription>
                {locale === 'fr' ? 'Deals publiés' : 'العروض المنشورة'}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">
                {dbUser._count.votes}
              </CardTitle>
              <CardDescription>
                {locale === 'fr' ? 'Votes' : 'الأصوات'}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">
                {dbUser._count.comments}
              </CardTitle>
              <CardDescription>
                {locale === 'fr' ? 'Commentaires' : 'التعليقات'}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold">
                {dbUser._count.alerts}
              </CardTitle>
              <CardDescription>
                {locale === 'fr' ? 'Alertes' : 'التنبيهات'}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Alerts Section */}
        <div id="alerts">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {locale === 'fr' ? 'Mes alertes' : 'تنبيهاتي'}
                  </CardTitle>
                  <CardDescription>
                    {locale === 'fr' 
                      ? 'Gérez vos alertes de recherche'
                      : 'إدارة تنبيهات البحث'
                    }
                  </CardDescription>
                </div>
                <Link href={`/${locale}/search`}>
                  <Button>
                    <Plus className="h-4 w-4 me-2" />
                    {locale === 'fr' ? 'Nouvelle alerte' : 'تنبيه جديد'}
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <AlertsList alerts={alerts} locale={locale as 'fr' | 'ar'} />
            </CardContent>
          </Card>
        </div>

        {/* Profile Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {locale === 'fr' ? 'Informations du profil' : 'معلومات الملف الشخصي'}
            </CardTitle>
            <CardDescription>
              {locale === 'fr' 
                ? 'Mettez à jour vos informations personnelles'
                : 'تحديث معلوماتك الشخصية'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AccountForm 
              user={dbUser} 
              locale={locale as 'fr' | 'ar'} 
            />
          </CardContent>
        </Card>

        {/* Member Since */}
        <p className="text-sm text-muted-foreground text-center">
          {locale === 'fr' ? 'Membre depuis' : 'عضو منذ'}{' '}
          {new Date(dbUser.createdAt).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'ar-MA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>
    </div>
  )
}

