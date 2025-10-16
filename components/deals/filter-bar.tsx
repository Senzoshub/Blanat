'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Filter, X } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
interface CategoryOption {
  id: string
  name: string
  nameAr: string | null
  slug: string
  icon: string | null
}

interface MerchantOption {
  id: string
  name: string
  slug: string
  domain: string
}

interface FilterBarProps {
  categories: CategoryOption[]
  merchants: MerchantOption[]
  locale: string
}

export function FilterBar({ categories, merchants, locale }: FilterBarProps) {
  const t = useTranslations('filters')
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Get current filters from URL
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [merchant, setMerchant] = useState(searchParams.get('merchant') || '')
  const [dealType, setDealType] = useState(searchParams.get('type') || 'all')
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [isOpen, setIsOpen] = useState(false)

  const hasActiveFilters = category || merchant || dealType !== 'all' || minPrice || maxPrice

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    
    // Remove cursor on filter change
    params.delete('cursor')
    
    if (category) params.set('category', category)
    else params.delete('category')
    
    if (merchant) params.set('merchant', merchant)
    else params.delete('merchant')
    
    if (dealType !== 'all') params.set('type', dealType)
    else params.delete('type')
    
    if (minPrice) params.set('minPrice', minPrice)
    else params.delete('minPrice')
    
    if (maxPrice) params.set('maxPrice', maxPrice)
    else params.delete('maxPrice')
    
    router.push(`?${params.toString()}`)
    setIsOpen(false)
  }

  const resetFilters = () => {
    setCategory('')
    setMerchant('')
    setDealType('all')
    setMinPrice('')
    setMaxPrice('')
    
    const params = new URLSearchParams()
    router.push(`?${params.toString()}`)
    setIsOpen(false)
  }

  return (
    <div className="mb-6">
      {/* Toggle Button */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2 mb-4"
      >
        <Filter className="h-4 w-4" />
        {t('title')}
        {hasActiveFilters && (
          <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">
            {[category, merchant, dealType !== 'all', minPrice, maxPrice].filter(Boolean).length}
          </span>
        )}
      </Button>

      {/* Filter Panel */}
      {isOpen && (
        <Card className="p-6 space-y-6 animate-in slide-in-from-top-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div className="space-y-2">
              <Label>{t('category')}</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder={t('allCategories')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('allCategories')}</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.icon} {locale === 'ar' && cat.nameAr ? cat.nameAr : cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Merchant Filter */}
            <div className="space-y-2">
              <Label>{t('merchant')}</Label>
              <Select value={merchant} onValueChange={setMerchant}>
                <SelectTrigger>
                  <SelectValue placeholder={t('allMerchants')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('allMerchants')}</SelectItem>
                  {merchants.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Deal Type Filter */}
            <div className="space-y-2">
              <Label>{t('dealType')}</Label>
              <Select value={dealType} onValueChange={setDealType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('all')}</SelectItem>
                  <SelectItem value="local">{t('localOnly')}</SelectItem>
                  <SelectItem value="online">{t('onlineOnly')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <Label>{t('priceRange')}</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder={t('minPrice')}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-1/2"
                />
                <Input
                  type="number"
                  placeholder={t('maxPrice')}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-1/2"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button onClick={applyFilters} className="gap-2">
              <Filter className="h-4 w-4" />
              {t('apply')}
            </Button>
            {hasActiveFilters && (
              <Button variant="outline" onClick={resetFilters} className="gap-2">
                <X className="h-4 w-4" />
                {t('reset')}
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
