"use client"

import { ChevronUp, ChevronDown, Clock, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import MerchantBadge from "./merchant-badge"
import TemperatureBar from "./temperature-bar"

interface DealCardProps {
  deal: {
    id: string
    title: string
    description?: string
    imageUrl?: string
    price: number
    originalPrice?: number
    discount?: number
    merchant: {
      name: string
      logo?: string
    }
    category: {
      name: string
    }
    city?: string
    isLocal: boolean
    createdAt: Date
    expiresAt?: Date
    hotScore: number
    votes: {
      upvotes: number
      downvotes: number
    }
    tags?: string[]
  }
  locale: string
}

export default function DealCard({ deal, locale }: DealCardProps) {
  const isRTL = locale === "ar"
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }
  
  const getTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 60) {
      return isRTL ? `منذ ${diffInMinutes} دقيقة` : `il y a ${diffInMinutes} min`
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60)
      return isRTL ? `منذ ${hours} ساعة` : `il y a ${hours}h`
    } else {
      const days = Math.floor(diffInMinutes / 1440)
      return isRTL ? `منذ ${days} يوم` : `il y a ${days}j`
    }
  }
  
  const getTimeLeft = (expiresAt: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours <= 0) {
      return isRTL ? "منتهي الصلاحية" : "Expiré"
    } else if (diffInHours < 24) {
      return isRTL ? `${diffInHours} ساعة متبقية` : `${diffInHours}h restantes`
    } else {
      const days = Math.floor(diffInHours / 24)
      return isRTL ? `${days} يوم متبقي` : `${days}j restantes`
    }
  }
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-soft hover:shadow-soft-hover transition-all duration-200">
      {/* Image avec badge de remise */}
      <div className="relative aspect-[4/3] bg-gray-100">
        {deal.imageUrl ? (
          <img
            src={deal.imageUrl}
            alt={deal.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-blue/20 to-brand-teal/20 flex items-center justify-center">
            <span className="text-4xl">🛍️</span>
          </div>
        )}
        
        {/* Badge de remise */}
        {deal.discount && (
          <Badge className="absolute top-3 right-3 bg-brand-terracotta text-white">
            -{deal.discount}%
          </Badge>
        )}
        
        {/* Badge local/online */}
        <Badge 
          variant="outline" 
          className={`absolute top-3 ${isRTL ? 'left-3' : 'left-3'} bg-white/90`}
        >
          {deal.isLocal ? "📍 Local" : "🌐 En ligne"}
        </Badge>
      </div>
      
      {/* Contenu */}
      <div className="p-4">
        {/* Titre */}
        <h3 className={`font-semibold text-lg mb-2 line-clamp-2 ${isRTL ? 'font-tajawal' : 'font-inter'}`}>
          {deal.title}
        </h3>
        
        {/* Marchand */}
        <div className="mb-3">
          <MerchantBadge 
            name={deal.merchant.name} 
            logo={deal.merchant.logo}
            size="sm"
          />
        </div>
        
        {/* Prix */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl font-bold text-brand-blue">
            {formatPrice(deal.price)}
          </span>
          {deal.originalPrice && (
            <span className="text-lg text-gray-500 line-through">
              {formatPrice(deal.originalPrice)}
            </span>
          )}
        </div>
        
        {/* Ville et temps */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>{deal.city || "Tout le Maroc"}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>
              {deal.expiresAt ? getTimeLeft(deal.expiresAt) : getTimeAgo(deal.createdAt)}
            </span>
          </div>
        </div>
        
        {/* Temperature Bar */}
        <div className="mb-4">
          <TemperatureBar temperature={deal.hotScore} size="sm" />
        </div>
        
        {/* Votes */}
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {/* TODO: Implement vote logic */}}
            className="flex items-center gap-1"
          >
            <ChevronUp className="w-4 h-4" />
            <span>{deal.votes.upvotes}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {/* TODO: Implement vote logic */}}
            className="flex items-center gap-1"
          >
            <ChevronDown className="w-4 h-4" />
            <span>{deal.votes.downvotes}</span>
          </Button>
        </div>
        
        {/* Tags */}
        {deal.tags && deal.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {deal.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
