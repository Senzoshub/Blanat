import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { UserMenu } from '@/components/user-menu'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'

interface NavigationProps {
  locale: string
}

export async function Navigation({ locale }: NavigationProps) {
  const t = useTranslations('nav')

  // Get current user
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let dbUser = null
  if (user) {
    dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: {
        email: true,
        username: true,
        avatarUrl: true,
      },
    })
  }

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href={`/${locale}`} className="text-2xl font-bold">
            🔥 Morocco Deals
          </Link>

          <div className="flex items-center gap-4">
            <Link href={`/${locale}/hot`}>
              <Button variant="ghost">
                {t('hot')}
              </Button>
            </Link>
            <Link href={`/${locale}/new`}>
              <Button variant="ghost">
                {t('new')}
              </Button>
            </Link>
                   <Link href={`/${locale}/search`}>
                     <Button variant="ghost">
                       🔍 {locale === 'fr' ? 'Recherche' : 'بحث'}
                     </Button>
                   </Link>
                   
                   <Link href={`/${locale}/onboarding`}>
                     <Button variant="ghost" size="sm">
                       🚀
                     </Button>
                   </Link>

            {dbUser ? (
              <>
                <Link href={`/${locale}/submit`}>
                  <Button>
                    {t('submit')}
                  </Button>
                </Link>
                <UserMenu user={dbUser} locale={locale as 'fr' | 'ar'} />
              </>
            ) : (
              <>
                <Link href={`/${locale}/signin`}>
                  <Button variant="outline">
                    {locale === 'fr' ? 'Connexion' : 'دخول'}
                  </Button>
                </Link>
                <Link href={`/${locale}/signup`}>
                  <Button>
                    {locale === 'fr' ? "S'inscrire" : 'تسجيل'}
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
