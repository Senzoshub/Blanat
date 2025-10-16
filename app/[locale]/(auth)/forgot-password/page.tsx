import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params
  
  return {
    title: `${locale === 'fr' ? 'Mot de passe oublié' : 'نسيت كلمة المرور'} - Morocco Deals`,
  }
}

export default async function ForgotPasswordPage({ params }: PageProps) {
  const { locale } = await params

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">
            {locale === 'fr' ? 'Mot de passe oublié ?' : 'نسيت كلمة المرور؟'}
          </h1>
          <p className="text-muted-foreground">
            {locale === 'fr' 
              ? 'Entrez votre email pour réinitialiser votre mot de passe'
              : 'أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور'
            }
          </p>
        </div>

        {/* Form */}
        <ForgotPasswordForm locale={locale as 'fr' | 'ar'} />

        {/* Back to Sign In */}
        <div className="text-center">
          <Link 
            href={`/${locale}/signin`}
            className="text-sm text-primary hover:underline"
          >
            ← {locale === 'fr' ? 'Retour à la connexion' : 'العودة لتسجيل الدخول'}
          </Link>
        </div>
      </div>
    </div>
  )
}

