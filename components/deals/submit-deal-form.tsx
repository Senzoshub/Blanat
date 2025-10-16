'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { submitDealSchema, type SubmitDealInput } from '@/lib/validations/submit-deal'
import { submitDeal } from '@/app/actions/submit-deal'
import { detectOrCreateMerchant } from '@/lib/merchants/detect'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import TurnstileServer from '@/components/turnstile-server'
import { toast } from 'sonner'
import { Loader2, X, Upload, Globe, MapPin } from 'lucide-react'
import type { Category } from '@prisma/client'

interface SubmitDealFormProps {
  categories: Category[]
  locale: 'fr' | 'ar'
}

export function SubmitDealForm({ categories, locale }: SubmitDealFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [turnstileToken, setTurnstileToken] = useState('')
  const [detectedMerchant, setDetectedMerchant] = useState<string | null>(null)
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(submitDealSchema.omit({ turnstileToken: true })) as any,
    defaultValues: {
      tags: [],
      isLocal: false,
    },
  })

  const isLocal = watch('isLocal')
  const url = watch('url')

  // Detect merchant when URL changes
  const handleUrlChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value
    setValue('url', newUrl)

    if (newUrl.startsWith('http')) {
      try {
        const domain = new URL(newUrl).hostname.replace(/^www\./, '')
        setDetectedMerchant(domain.split('.')[0])
      } catch {
        setDetectedMerchant(null)
      }
    } else {
      setDetectedMerchant(null)
    }
  }

  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    if (files.length + selectedImages.length > 5) {
      toast.error('Maximum 5 images allowed')
      return
    }

    setSelectedImages(prev => [...prev, ...files])
  }

  // Remove image
  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index))
  }

  // Add tag
  const addTag = () => {
    if (tagInput.trim() && tags.length < 10) {
      const newTag = tagInput.trim().toLowerCase()
      if (!tags.includes(newTag)) {
        const newTags = [...tags, newTag]
        setTags(newTags)
        setValue('tags', newTags)
      }
      setTagInput('')
    }
  }

  // Remove tag
  const removeTag = (tag: string) => {
    const newTags = tags.filter(t => t !== tag)
    setTags(newTags)
    setValue('tags', newTags)
  }

  const onSubmit = async (data: any) => {
    if (!turnstileToken) {
      toast.error('Please complete the captcha')
      return
    }

    startTransition(async () => {
      try {
        // Create FormData
        const formData = new FormData()
        formData.append('title', data.title)
        formData.append('description', data.description)
        formData.append('url', data.url)
        if (data.priceMAD) formData.append('priceMAD', data.priceMAD.toString())
        if (data.originalMAD) formData.append('originalMAD', data.originalMAD.toString())
        formData.append('categoryId', data.categoryId)
        formData.append('tags', JSON.stringify(data.tags))
        formData.append('isLocal', data.isLocal.toString())
        if (data.city) formData.append('city', data.city)
        if (data.couponCode) formData.append('couponCode', data.couponCode)
        if (data.expiresAt) formData.append('expiresAt', data.expiresAt.toISOString())
        formData.append('turnstileToken', turnstileToken)

        // Submit deal
        const result = await submitDeal(formData)

        if (!result.success) {
          toast.error(result.error || 'Failed to submit deal')
          return
        }

        // Upload images if any
        if (selectedImages.length > 0 && result.dealId) {
          const imageFormData = new FormData()
          imageFormData.append('dealId', result.dealId)
          selectedImages.forEach((file, index) => {
            imageFormData.append(`image-${index}`, file)
          })

          const uploadResponse = await fetch('/api/upload-deal-images', {
            method: 'POST',
            body: imageFormData,
          })

          if (!uploadResponse.ok) {
            console.error('Image upload failed')
          }
        }

        // Success!
        toast.success(
          locale === 'fr'
            ? 'Deal soumis avec succès! En attente de modération.'
            : 'تم إرسال العرض بنجاح! في انتظار الموافقة'
        )

        // Redirect to deal detail
        router.push(`/${locale}/deals/${result.dealId}`)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'An error occurred')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title */}
      <div>
        <Label htmlFor="title">
          {locale === 'fr' ? 'Titre du deal' : 'عنوان العرض'} *
        </Label>
        <Input
          id="title"
          {...register('title')}
          placeholder={locale === 'fr' ? 'Ex: iPhone 14 Pro à -30%' : 'مثال: iPhone 14 Pro بخصم 30%'}
          className="mt-1"
        />
        {errors.title && (
          <p className="text-sm text-destructive mt-1">{errors.title.message as string}</p>
        )}
      </div>

      {/* URL */}
      <div>
        <Label htmlFor="url">
          {locale === 'fr' ? 'URL du deal' : 'رابط العرض'} *
        </Label>
        <Input
          id="url"
          {...register('url')}
          onChange={handleUrlChange}
          type="url"
          placeholder="https://..."
          className="mt-1"
        />
        {detectedMerchant && (
          <p className="text-sm text-muted-foreground mt-1">
            🏪 {locale === 'fr' ? 'Marchand détecté:' : 'تم اكتشاف المتجر:'} <strong>{detectedMerchant}</strong>
          </p>
        )}
        {errors.url && (
          <p className="text-sm text-destructive mt-1">{errors.url.message as string}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">
          {locale === 'fr' ? 'Description' : 'الوصف'} *
        </Label>
        <Textarea
          id="description"
          {...register('description')}
          rows={4}
          placeholder={locale === 'fr' ? 'Décrivez le deal en détail...' : 'اشرح تفاصيل العرض...'}
          className="mt-1"
        />
        {errors.description && (
          <p className="text-sm text-destructive mt-1">{errors.description.message as string}</p>
        )}
      </div>

      {/* Prices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="priceMAD">
            {locale === 'fr' ? 'Prix (MAD)' : 'السعر (درهم)'}
          </Label>
          <Input
            id="priceMAD"
            {...register('priceMAD', { valueAsNumber: true })}
            type="number"
            step="0.01"
            placeholder="0.00"
            className="mt-1"
          />
          {errors.priceMAD && (
            <p className="text-sm text-destructive mt-1">{errors.priceMAD.message as string}</p>
          )}
        </div>

        <div>
          <Label htmlFor="originalMAD">
            {locale === 'fr' ? 'Prix original (MAD)' : 'السعر الأصلي (درهم)'}
          </Label>
          <Input
            id="originalMAD"
            {...register('originalMAD', { valueAsNumber: true })}
            type="number"
            step="0.01"
            placeholder="0.00"
            className="mt-1"
          />
          {errors.originalMAD && (
            <p className="text-sm text-destructive mt-1">{errors.originalMAD.message as string}</p>
          )}
        </div>
      </div>

      {/* Category */}
      <div>
        <Label htmlFor="categoryId">
          {locale === 'fr' ? 'Catégorie' : 'الفئة'} *
        </Label>
        <Select onValueChange={(value) => setValue('categoryId', value)}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder={locale === 'fr' ? 'Sélectionner...' : 'اختر...'} />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.icon} {locale === 'ar' && cat.nameAr ? cat.nameAr : cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.categoryId && (
          <p className="text-sm text-destructive mt-1">{errors.categoryId.message as string}</p>
        )}
      </div>

      {/* Local/Online Toggle */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {locale === 'fr' ? 'Type de deal' : 'نوع العرض'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              type="button"
              variant={isLocal ? 'outline' : 'default'}
              onClick={() => setValue('isLocal', false)}
              className="flex-1"
            >
              <Globe className="h-4 w-4 me-2" />
              {locale === 'fr' ? 'En ligne' : 'إلكتروني'}
            </Button>
            <Button
              type="button"
              variant={isLocal ? 'default' : 'outline'}
              onClick={() => setValue('isLocal', true)}
              className="flex-1"
            >
              <MapPin className="h-4 w-4 me-2" />
              {locale === 'fr' ? 'Local' : 'محلي'}
            </Button>
          </div>

          {/* City (only for local) */}
          {isLocal && (
            <div>
              <Label htmlFor="city">
                {locale === 'fr' ? 'Ville' : 'المدينة'}
              </Label>
              <Input
                id="city"
                {...register('city')}
                placeholder={locale === 'fr' ? 'Ex: Casablanca' : 'مثال: الدار البيضاء'}
                className="mt-1"
              />
              {errors.city && (
                <p className="text-sm text-destructive mt-1">{errors.city.message as string}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tags */}
      <div>
        <Label htmlFor="tags">
          {locale === 'fr' ? 'Tags (max 10)' : 'الوسوم (حد أقصى 10)'}
        </Label>
        <div className="flex gap-2 mt-1">
          <Input
            id="tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addTag()
              }
            }}
            placeholder={locale === 'fr' ? 'Ajouter un tag...' : 'أضف وسم...'}
            disabled={tags.length >= 10}
          />
          <Button type="button" onClick={addTag} disabled={tags.length >= 10}>
            {locale === 'fr' ? 'Ajouter' : 'إضافة'}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      </div>

      {/* Coupon Code & Expiry */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="couponCode">
            {locale === 'fr' ? 'Code promo' : 'كود الخصم'}
          </Label>
          <Input
            id="couponCode"
            {...register('couponCode')}
            placeholder="SAVE30"
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="expiresAt">
            {locale === 'fr' ? 'Date d\'expiration' : 'تاريخ الانتهاء'}
          </Label>
          <Input
            id="expiresAt"
            {...register('expiresAt', {
              setValueAs: (value) => value ? new Date(value) : null,
            })}
            type="date"
            className="mt-1"
          />
        </div>
      </div>

      {/* Images */}
      <div>
        <Label htmlFor="images">
          {locale === 'fr' ? 'Images (max 5)' : 'الصور (حد أقصى 5)'}
        </Label>
        <div className="mt-1">
          <Input
            id="images"
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
            disabled={selectedImages.length >= 5}
            className="hidden"
          />
          <label htmlFor="images">
            <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors">
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {locale === 'fr' 
                  ? 'Cliquez pour ajouter des images'
                  : 'انقر لإضافة الصور'
                }
              </p>
            </div>
          </label>
        </div>

        {selectedImages.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
            {selectedImages.map((file, index) => (
              <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 end-1 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Turnstile */}
      <div className="flex justify-center">
        <TurnstileServer onVerify={setTurnstileToken} />
      </div>

      {/* Submit */}
      <Button type="submit" className="w-full" size="lg" disabled={isPending || !turnstileToken}>
        {isPending && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
        {locale === 'fr' ? 'Soumettre le deal' : 'إرسال العرض'}
      </Button>
    </form>
  )
}

