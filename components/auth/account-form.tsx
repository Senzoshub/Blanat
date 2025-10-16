'use client'

import { useState, useTransition } from 'react'
import { updateProfile } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, User, Image as ImageIcon, AlertCircle, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

interface AccountFormProps {
  user: {
    email: string
    username: string | null
    avatarUrl: string | null
  }
  locale: 'fr' | 'ar'
}

export function AccountForm({ user, locale }: AccountFormProps) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await updateProfile(formData)

      if (!result.success) {
        setError(result.error || 'Failed to update profile')
        toast.error(
          locale === 'fr'
            ? 'Erreur lors de la mise à jour'
            : 'خطأ في التحديث'
        )
        return
      }

      setSuccess(true)
      toast.success(
        locale === 'fr' 
          ? 'Profil mis à jour avec succès !'
          : 'تم تحديث الملف الشخصي بنجاح!'
      )

      // Reset success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50 dark:bg-green-950">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            {locale === 'fr'
              ? 'Profil mis à jour avec succès !'
              : 'تم تحديث الملف الشخصي بنجاح!'}
          </AlertDescription>
        </Alert>
      )}

      {/* Email (readonly) */}
      <div className="space-y-2">
        <Label htmlFor="email">
          {locale === 'fr' ? 'Email' : 'البريد الإلكتروني'}
        </Label>
        <Input
          id="email"
          type="email"
          value={user.email}
          disabled
          className="bg-muted"
        />
        <p className="text-xs text-muted-foreground">
          {locale === 'fr' 
            ? "L'email ne peut pas être modifié"
            : 'لا يمكن تغيير البريد الإلكتروني'
          }
        </p>
      </div>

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
            defaultValue={user.username || ''}
            placeholder={locale === 'fr' ? 'utilisateur123' : 'مستخدم123'}
            disabled={isPending}
            className="ps-10"
          />
        </div>
      </div>

      {/* Avatar URL */}
      <div className="space-y-2">
        <Label htmlFor="avatarUrl">
          {locale === 'fr' ? "URL de l'avatar" : 'رابط الصورة الرمزية'}
        </Label>
        <div className="relative">
          <ImageIcon className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="avatarUrl"
            name="avatarUrl"
            type="url"
            defaultValue={user.avatarUrl || ''}
            placeholder="https://..."
            disabled={isPending}
            className="ps-10"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {locale === 'fr' 
            ? 'URL de votre photo de profil'
            : 'رابط صورة ملفك الشخصي'
          }
        </p>
      </div>

      {/* Preview Avatar */}
      {user.avatarUrl && (
        <div className="flex items-center gap-3">
          <img
            src={user.avatarUrl}
            alt="Avatar"
            className="w-16 h-16 rounded-full object-cover"
          />
          <p className="text-sm text-muted-foreground">
            {locale === 'fr' ? 'Avatar actuel' : 'الصورة الرمزية الحالية'}
          </p>
        </div>
      )}

      {/* Submit Button */}
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
        {locale === 'fr' ? 'Enregistrer les modifications' : 'حفظ التغييرات'}
      </Button>
    </form>
  )
}

