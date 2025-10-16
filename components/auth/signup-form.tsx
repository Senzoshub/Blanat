'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { signUp } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Mail, Lock, User, AlertCircle, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

interface SignUpFormProps {
  locale: 'fr' | 'ar'
  redirectTo?: string
}

export function SignUpForm({ locale, redirectTo }: SignUpFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    const formData = new FormData(e.currentTarget)
    const password = formData.get('password') as string
    const confirmPassword = formData.get('confirmPassword') as string

    // Validate passwords match
    if (password !== confirmPassword) {
      setError(
        locale === 'fr' 
          ? 'Les mots de passe ne correspondent pas'
          : 'كلمات المرور غير متطابقة'
      )
      return
    }

    startTransition(async () => {
      const result = await signUp(formData)

      if (!result.success) {
        setError(result.error || 'Failed to sign up')
        return
      }

      setSuccess(true)
      toast.success(
        locale === 'fr' 
          ? 'Compte créé avec succès ! Vérifiez votre email.'
          : 'تم إنشاء الحساب بنجاح! تحقق من بريدك الإلكتروني.'
      )

      // Redirect after success
      setTimeout(() => {
        router.push(redirectTo || `/${locale}/`)
        router.refresh()
      }, 2000)
    })
  }

  if (success) {
    return (
      <Alert className="border-green-200 bg-green-50 dark:bg-green-950">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          {locale === 'fr'
            ? 'Compte créé ! Vérifiez votre email pour confirmer votre adresse.'
            : 'تم إنشاء الحساب! تحقق من بريدك الإلكتروني للتأكيد.'}
        </AlertDescription>
      </Alert>
    )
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

          {/* Username */}
          <div className="space-y-2">
            <Label htmlFor="username">
              {locale === 'fr' ? "Nom d'utilisateur" : 'اسم المستخدم'}
            </Label>
            <div className="relative">
              <User className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="username"
                name="username"
                type="text"
                placeholder={locale === 'fr' ? 'utilisateur123' : 'مستخدم123'}
                disabled={isPending}
                className="ps-10"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {locale === 'fr' ? 'Optionnel (sera généré depuis votre email)' : 'اختياري (سيتم إنشاؤه من بريدك الإلكتروني)'}
            </p>
          </div>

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
                minLength={8}
                disabled={isPending}
                className="ps-10"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {locale === 'fr' ? 'Au moins 8 caractères' : 'على الأقل 8 أحرف'}
            </p>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">
              {locale === 'fr' ? 'Confirmer le mot de passe' : 'تأكيد كلمة المرور'}
            </Label>
            <div className="relative">
              <Lock className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                required
                minLength={8}
                disabled={isPending}
                className="ps-10"
              />
            </div>
          </div>
        </CardContent>

        <CardFooter>
          <Button type="submit" className="w-full" size="lg" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
            {locale === 'fr' ? "S'inscrire" : 'إنشاء حساب'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

