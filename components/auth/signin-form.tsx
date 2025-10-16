'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Mail, Lock, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface SignInFormProps {
  locale: 'fr' | 'ar'
  redirectTo?: string
}

export function SignInForm({ locale, redirectTo }: SignInFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await signIn(formData)

      if (!result.success) {
        setError(result.error || 'Failed to sign in')
        return
      }

      toast.success(
        locale === 'fr' 
          ? 'Connexion réussie !'
          : 'تم تسجيل الدخول بنجاح!'
      )

      router.push(redirectTo || `/${locale}/`)
      router.refresh()
    })
  }

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4 pt-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">
              {locale === 'fr' ? 'Email' : 'البريد الإلكتروني'}
            </Label>
            <div className="relative">
              <Mail className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="vous@exemple.com"
                required
                disabled={isPending}
                className="ps-10"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">
              {locale === 'fr' ? 'Mot de passe' : 'كلمة المرور'}
            </Label>
            <div className="relative">
              <Lock className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                disabled={isPending}
                className="ps-10"
              />
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="text-end">
            <Link
              href={`/${locale}/forgot-password`}
              className="text-sm text-primary hover:underline"
            >
              {locale === 'fr' ? 'Mot de passe oublié ?' : 'نسيت كلمة المرور؟'}
            </Link>
          </div>
        </CardContent>

        <CardFooter>
          <Button type="submit" className="w-full" size="lg" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
            {locale === 'fr' ? 'Se connecter' : 'تسجيل الدخول'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

