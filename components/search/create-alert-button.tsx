'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Bell, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createAlert } from '@/app/actions/alerts'
import { useRouter } from 'next/navigation'

interface CreateAlertButtonProps {
  query: string
  filters: Record<string, string>
  locale: 'fr' | 'ar'
}

export function CreateAlertButton({ query, filters, locale }: CreateAlertButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [alertName, setAlertName] = useState(query ? `${query}` : '')
  const [frequency, setFrequency] = useState<'INSTANT' | 'DAILY'>('INSTANT')
  const router = useRouter()

  const handleCreateAlert = async () => {
    if (!alertName) {
      toast.error(locale === 'fr' ? 'Veuillez entrer un nom' : 'الرجاء إدخال اسم')
      return
    }

    startTransition(async () => {
      try {
        const formData = new FormData()
        formData.append('name', alertName)
        formData.append('keyword', query || '')
        formData.append('frequency', frequency)
        
        // Add filters
        if (filters.category) formData.append('categoryId', filters.category)
        if (filters.merchant) formData.append('merchantId', filters.merchant)
        if (filters.local) formData.append('isLocal', filters.local)
        if (filters.minPrice) formData.append('minPrice', filters.minPrice)
        if (filters.maxPrice) formData.append('maxPrice', filters.maxPrice)

        const result = await createAlert(formData)

        if (!result.success) {
          toast.error(result.error || (locale === 'fr' ? 'Erreur inconnue' : 'خطأ غير معروف'))
          return
        }

        toast.success(
          locale === 'fr'
            ? 'Alerte créée ! Vous recevrez un email pour les nouveaux deals.'
            : 'تم إنشاء التنبيه! ستتلقى بريدًا إلكترونيًا للعروض الجديدة.'
        )

        setIsOpen(false)
        setAlertName('')
        router.refresh()
      } catch (error) {
        toast.error(
          locale === 'fr'
            ? 'Erreur lors de la création de l\'alerte'
            : 'خطأ في إنشاء التنبيه'
        )
      }
    })
  }

  // Build filter description
  const filterDescription = []
  if (filters.category) filterDescription.push(`Category: ${filters.category}`)
  if (filters.merchant) filterDescription.push(`Merchant: ${filters.merchant}`)
  if (filters.local === 'true') filterDescription.push(locale === 'fr' ? 'Local' : 'محلي')
  if (filters.local === 'false') filterDescription.push(locale === 'fr' ? 'En ligne' : 'إلكتروني')
  if (filters.minPrice) filterDescription.push(`Min: ${filters.minPrice} MAD`)
  if (filters.maxPrice) filterDescription.push(`Max: ${filters.maxPrice} MAD`)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Bell className="h-4 w-4 me-2" />
          {locale === 'fr' ? 'Créer une alerte' : 'إنشاء تنبيه'}
        </Button>
      </DialogTrigger>
      
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {locale === 'fr' ? 'Créer une alerte de recherche' : 'إنشاء تنبيه بحث'}
          </DialogTitle>
          <DialogDescription>
            {locale === 'fr'
              ? 'Recevez un email lorsque de nouveaux deals correspondent à vos critères'
              : 'احصل على بريد إلكتروني عند ظهور عروض جديدة تطابق معاييرك'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Alert Name */}
          <div className="space-y-2">
            <Label htmlFor="alertName">
              {locale === 'fr' ? 'Nom de l\'alerte' : 'اسم التنبيه'}
            </Label>
            <Input
              id="alertName"
              value={alertName}
              onChange={(e) => setAlertName(e.target.value)}
              placeholder={locale === 'fr' ? 'Mon alerte...' : 'تنبيهي...'}
            />
          </div>

          {/* Frequency */}
          <div className="space-y-2">
            <Label htmlFor="frequency">
              {locale === 'fr' ? 'Fréquence' : 'التكرار'}
            </Label>
            <Select value={frequency} onValueChange={(val) => setFrequency(val as 'INSTANT' | 'DAILY')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INSTANT">
                  {locale === 'fr' ? 'Instantané (toutes les 5 min)' : 'فوري (كل 5 دقائق)'}
                </SelectItem>
                <SelectItem value="DAILY">
                  {locale === 'fr' ? 'Quotidien (08:00)' : 'يوميًا (08:00)'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Query Preview */}
          {query && (
            <div className="space-y-1">
              <Label className="text-sm text-muted-foreground">
                {locale === 'fr' ? 'Recherche' : 'البحث'}
              </Label>
              <p className="text-sm font-mono bg-muted p-2 rounded">
                {query}
              </p>
            </div>
          )}

          {/* Filters Preview */}
          {filterDescription.length > 0 && (
            <div className="space-y-1">
              <Label className="text-sm text-muted-foreground">
                {locale === 'fr' ? 'Filtres' : 'الفلاتر'}
              </Label>
              <div className="flex flex-wrap gap-2">
                {filterDescription.map((filter, i) => (
                  <span key={i} className="text-xs bg-muted px-2 py-1 rounded">
                    {filter}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button 
            onClick={handleCreateAlert} 
            disabled={isPending || !alertName}
          >
            {isPending && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
            {locale === 'fr' ? 'Créer l\'alerte' : 'إنشاء التنبيه'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

