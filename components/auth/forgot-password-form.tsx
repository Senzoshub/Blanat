'use client'

import { useState, useTransition } from 'react'
import { resetPassword } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Mail, AlertCircle, CheckCircle } from 'lucide-react'

interface ForgotPasswordFormProps {
  locale: 'fr' | 'ar'
}

export function ForgotPasswordForm({ locale }: ForgotPasswordFormProps) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await resetPassword(formData)

      if (!result.success) {
        setError(result.error || 'Failed to send reset email')
        return
      }

      setSuccess(true)
    })
  }

  if (success) {
    return (
      <Alert className="border-green-200 bg-green-50 dark:bg-green-950">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          {locale === 'fr'
            ? 'Email envoyé ! Vérifiez votre boîte de réception pour réinitialiser votre mot de passe.'
            : 'تم إرسال البريد الإلكتروني! تحقق من صندوق الوارد لإعادة تعيين كلمة المرور.'}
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
        </CardContent>

        <CardFooter>
          <Button type="submit" className="w-full" size="lg" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
            {locale === 'fr' ? 'Envoyer le lien' : 'إرسال الرابط'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

