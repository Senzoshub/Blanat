'use client'

import { useState, useTransition } from 'react'
import { Alert as AlertModel } from '@prisma/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bell, BellOff, Trash2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteAlert, toggleAlert } from '@/app/actions/alerts'
import { useRouter } from 'next/navigation'

interface AlertsListProps {
  alerts: (AlertModel & {
    category?: { name: string } | null
    merchant?: { name: string } | null
  })[]
  locale: 'fr' | 'ar'
}

export function AlertsList({ alerts, locale }: AlertsListProps) {
  const [isPending, startTransition] = useTransition()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const router = useRouter()

  const handleToggle = async (alertId: string) => {
    setLoadingId(alertId)
    startTransition(async () => {
      const result = await toggleAlert(alertId)
      if (result.success) {
        toast.success(locale === 'fr' ? 'Alerte mise à jour' : 'تم تحديث التنبيه')
        router.refresh()
      } else {
        toast.error(result.error || (locale === 'fr' ? 'Erreur' : 'خطأ'))
      }
      setLoadingId(null)
    })
  }

  const handleDelete = async (alertId: string) => {
    if (!confirm(locale === 'fr' ? 'Supprimer cette alerte ?' : 'حذف هذا التنبيه؟')) {
      return
    }

    setLoadingId(alertId)
    startTransition(async () => {
      const result = await deleteAlert(alertId)
      if (result.success) {
        toast.success(locale === 'fr' ? 'Alerte supprimée' : 'تم حذف التنبيه')
        router.refresh()
      } else {
        toast.error(result.error || (locale === 'fr' ? 'Erreur' : 'خطأ'))
      }
      setLoadingId(null)
    })
  }

  if (alerts.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <Bell className="mx-auto h-12 w-12 mb-4 opacity-50" />
          <p>
            {locale === 'fr' 
              ? 'Aucune alerte configurée'
              : 'لا توجد تنبيهات مكوّنة'
            }
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => {
        const isLoading = loadingId === alert.id
        
        // Build criteria description
        const criteria = []
        if (alert.keyword) criteria.push(`"${alert.keyword}"`)
        if (alert.category?.name) criteria.push(alert.category.name)
        if (alert.merchant?.name) criteria.push(alert.merchant.name)
        if (alert.isLocal !== null) {
          criteria.push(alert.isLocal ? (locale === 'fr' ? 'Local' : 'محلي') : (locale === 'fr' ? 'En ligne' : 'إلكتروني'))
        }
        if (alert.minPrice) criteria.push(`Min: ${alert.minPrice} MAD`)
        if (alert.maxPrice) criteria.push(`Max: ${alert.maxPrice} MAD`)

        return (
          <Card key={alert.id} className={!alert.isActive ? 'opacity-60' : ''}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <CardTitle className="text-lg">{alert.name}</CardTitle>
                    {alert.isActive ? (
                      <Badge variant="default">
                        {locale === 'fr' ? 'Actif' : 'نشط'}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        {locale === 'fr' ? 'Inactif' : 'غير نشط'}
                      </Badge>
                    )}
                    <Badge variant="outline">
                      {alert.frequency === 'INSTANT'
                        ? locale === 'fr' ? 'Instantané' : 'فوري'
                        : locale === 'fr' ? 'Quotidien' : 'يومي'
                      }
                    </Badge>
                  </div>
                  <CardDescription>
                    {criteria.length > 0 ? criteria.join(' • ') : (locale === 'fr' ? 'Tous les deals' : 'جميع العروض')}
                  </CardDescription>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleToggle(alert.id)}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : alert.isActive ? (
                      <Bell className="h-4 w-4" />
                    ) : (
                      <BellOff className="h-4 w-4" />
                    )}
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(alert.id)}
                    disabled={isLoading}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        )
      })}
    </div>
  )
}

