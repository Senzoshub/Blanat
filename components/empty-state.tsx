"use client"

import { Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  locale: string
}

export default function EmptyState({ locale }: EmptyStateProps) {
  const isRTL = locale === "ar"
  
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <div className="max-w-md mx-auto">
        {/* Icône */}
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Search className="w-12 h-12 text-gray-400" />
        </div>
        
        {/* Titre */}
        <h3 className={`text-2xl font-semibold text-gray-900 mb-4 ${isRTL ? 'font-tajawal' : 'font-inter'}`}>
          {locale === "ar" 
            ? "لا توجد صفقات متاحة" 
            : "Aucun deal trouvé"
          }
        </h3>
        
        {/* Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          {locale === "ar"
            ? "لا توجد صفقات مطابقة لبحثك حالياً. جرب تعديل الفلاتر أو شارك صفقة جديدة مع المجتمع."
            : "Aucun deal ne correspond à votre recherche pour le moment. Essayez de modifier les filtres ou partagez une nouvelle offre avec la communauté."
          }
        </p>
        
        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg"
            className="bg-brand-blue hover:bg-brand-blue/90 text-white"
          >
            <Plus className="mr-2 h-5 w-5" />
            {locale === "ar" ? "نشر صفقة جديدة" : "Poster un deal"}
          </Button>
          
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => {/* TODO: Implement refresh logic */}}
          >
            {locale === "ar" ? "تحديث الصفحة" : "Actualiser"}
          </Button>
        </div>
      </div>
    </div>
  )
}
