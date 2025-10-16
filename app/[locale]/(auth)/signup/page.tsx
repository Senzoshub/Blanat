import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SignUpForm } from '@/components/auth/signup-form'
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
    title: `${t('signUp')} - Morocco Deals`,
  }
}

export default async function SignUpPage({ params, searchParams }: PageProps) {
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
            {locale === 'fr' ? 'Créer un compte' : 'إنشاء حساب'}
          </h1>
          <p className="text-muted-foreground">
            {locale === 'fr' 
              ? 'Rejoignez la communauté des chasseurs de bons plans'
              : 'انضم إلى مجتمع صائدي العروض'
            }
          </p>
        </div>

        {/* Sign Up Form */}
        <SignUpForm locale={locale as 'fr' | 'ar'} redirectTo={redirectTo} />

        {/* Links */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            {locale === 'fr' ? 'Déjà un compte ?' : 'لديك حساب بالفعل؟'}{' '}
            <Link 
              href={`/${locale}/signin${redirectTo ? `?redirect=${redirectTo}` : ''}`}
              className="text-primary hover:underline font-medium"
            >
              {locale === 'fr' ? 'Se connecter' : 'تسجيل الدخول'}
            </Link>
          </p>
        </div>

        {/* Terms */}
        <p className="text-xs text-center text-muted-foreground">
          {locale === 'fr' 
            ? "En vous inscrivant, vous acceptez nos Conditions d'utilisation et notre Politique de confidentialité."
            : 'بالتسجيل، فإنك توافق على شروط الاستخدام وسياسة الخصوصية.'
          }
        </p>
      </div>
    </div>
  )
}

