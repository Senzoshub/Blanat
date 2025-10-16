import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import DealCard from '@/components/deals/deal-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ExternalLink, Clock, Tag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

interface PageProps {
  params: Promise<{ locale: string; id: string }>
}

// Revalidate every 60 seconds
export const revalidate = 60

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params
  
  const deal = await prisma.deal.findUnique({
    where: { id },
    select: { title: true, description: true },
  })

  if (!deal) {
    return { title: 'Deal not found' }
  }

  return {
    title: `${deal.title} - Morocco Deals`,
    description: deal.description,
  }
}

export default async function DealDetailPage({ params }: PageProps) {
  const { locale, id } = await params

  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatarUrl: true,
        },
      },
      category: true,
      merchant: true,
      votes: true,
      images: {
        orderBy: { order: 'asc' },
      },
      _count: {
        select: {
          comments: true,
        },
      },
    },
  })

  if (!deal) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'deal' })

  // Calculate discount
  const discount = deal.originalMAD && deal.priceMAD
    ? Math.round(((deal.originalMAD - deal.priceMAD) / deal.originalMAD) * 100)
    : 0

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Back link */}
        <Link
          href={`/${locale}/hot`}
          className="text-sm text-muted-foreground hover:text-primary mb-4 inline-block"
        >
          ← {locale === 'fr' ? 'Retour aux deals' : 'العودة للعروض'}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Images */}
            {/* Images */}
            {deal.images.length > 0 ? (
              <div className="space-y-4">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <Image
                    src={deal.images[0].url}
                    alt={deal.title}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                {deal.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {deal.images.slice(1).map((img, index) => (
                      <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                        <Image
                          src={img.url}
                          alt={`${deal.title} - ${index + 2}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {/* Title & Description */}
            <div>
              <h1 className="text-3xl font-bold mb-4">{deal.title}</h1>
              
              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="outline">
                  {deal.category.icon} {locale === 'ar' && deal.category.nameAr ? deal.category.nameAr : deal.category.name}
                </Badge>
                {deal.merchant && (
                  <Badge variant="secondary">
                    {deal.merchant.name}
                  </Badge>
                )}
                {deal.isLocal && deal.city && (
                  <Badge variant="outline" className="gap-1">
                    📍 {deal.city}
                  </Badge>
                )}
                {deal.couponCode && (
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100 font-mono">
                    {deal.couponCode}
                  </Badge>
                )}
              </div>

              {/* Tags */}
              {deal.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {deal.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      <Tag className="h-3 w-3" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Description */}
              <div className="prose dark:prose-invert max-w-none">
                <p className="whitespace-pre-wrap">{deal.description}</p>
              </div>
            </div>

            {/* Expires */}
            {deal.expiresAt && new Date(deal.expiresAt) > new Date() && (
              <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                <CardContent className="py-4 flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm">
                    {t('expiresAt')}: {new Date(deal.expiresAt).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'ar-MA')}
                  </span>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Card */}
            <Card>
              <CardContent className="p-6 space-y-4">
                {deal.priceMAD !== null ? (
                  <>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-primary mb-2">
                        {deal.priceMAD === 0 ? t('free') : `${(deal.priceMAD / 100).toFixed(2)} MAD`}
                      </div>
                      {deal.originalMAD && deal.originalMAD > deal.priceMAD && (
                        <>
                          <div className="text-lg text-muted-foreground line-through mb-2">
                            {(deal.originalMAD / 100).toFixed(2)} MAD
                          </div>
                          <Badge variant="destructive" className="text-lg">
                            -{discount}%
                          </Badge>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center text-muted-foreground">
                    {locale === 'fr' ? 'Prix non spécifié' : 'السعر غير محدد'}
                  </div>
                )}

                <Button className="w-full gap-2">
                  <a href={deal.link} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    {t('goDeal')}
                  </a>
                </Button>

                {deal.couponCode && (
                  <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-xs text-muted-foreground mb-1">
                      {locale === 'fr' ? 'Code promo:' : 'كود الخصم:'}
                    </div>
                    <div className="font-mono font-bold text-lg">
                      {deal.couponCode}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Temperature */}
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-6xl font-bold mb-2">
                  {deal.temperature}°
                </div>
                <div className="text-sm text-muted-foreground">
                  {locale === 'fr' ? 'Température' : 'الحرارة'}
                </div>
              </CardContent>
            </Card>

            {/* User Info */}
            <Card>
              <CardContent className="p-6">
                <div className="text-xs text-muted-foreground mb-2">
                  {locale === 'fr' ? 'Publié par:' : 'نشر بواسطة:'}
                </div>
                <div className="font-medium">
                  {deal.user.username || 'Anonyme'}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {new Date(deal.createdAt).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'ar-MA')}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

