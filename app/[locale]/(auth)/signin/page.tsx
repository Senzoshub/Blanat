import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SignInForm } from '@/components/auth/signin-form'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ redirect?: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'auth' })
  
  return {
    title: `${t('signIn')} - Morocco Deals`,
  }
}

export default async function SignInPage({ params, searchParams }: PageProps) {
  const { locale } = await params
  const { redirect: redirectTo } = await searchParams

  // Check if already signed in
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect(redirectTo || `/${locale}/`)
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">
            {locale === 'fr' ? 'Connexion' : 'تسجيل الدخول'}
          </h1>
          <p className="text-muted-foreground">
            {locale === 'fr' 
              ? 'Connectez-vous pour publier des deals et voter'
              : 'قم بتسجيل الدخول لنشر العروض والتصويت'
            }
          </p>
        </div>

        {/* Sign In Form */}
        <SignInForm locale={locale as 'fr' | 'ar'} redirectTo={redirectTo} />

        {/* Links */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            {locale === 'fr' ? "Pas encore de compte ?" : 'ليس لديك حساب؟'}{' '}
            <Link 
              href={`/${locale}/signup${redirectTo ? `?redirect=${redirectTo}` : ''}`}
              className="text-primary hover:underline font-medium"
            >
              {locale === 'fr' ? "S'inscrire" : 'إنشاء حساب'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

