import { Search, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface HeroProps {
  locale: string
}

const quickFilters = [
  { id: "smartphones", label: "Smartphones", icon: "📱" },
  { id: "supermarket", label: "Supermarché", icon: "🛒" },
  { id: "fashion", label: "Mode", icon: "👕" },
]

export default function Hero({ locale }: HeroProps) {
  const isRTL = locale === "ar"
  
  return (
    <section className="mosaic-bg text-white py-16 md:py-24">
      <div className="container mx-auto px-4 text-center">
        {/* Titre principal */}
        <h1 className={`text-4xl md:text-6xl font-bold mb-6 ${isRTL ? 'font-tajawal' : 'font-inter'}`}>
          {locale === "ar" 
            ? "أفضل العروض في المغرب" 
            : "Les meilleures promos au Maroc"
          }
        </h1>
        
        {/* Sous-titre */}
        <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto">
          {locale === "ar"
            ? "اكتشف أفضل الصفقات والعروض من المتاجر المحلية والإلكترونية"
            : "Découvrez les meilleures offres et promos des commerces locaux et en ligne"
          }
        </p>
        
        {/* Champ de recherche */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="text"
              placeholder={locale === "ar" ? "ابحث عن صفقات..." : "Rechercher des deals..."}
              className="pl-12 pr-4 py-4 text-lg bg-white/10 border-white/20 text-white placeholder:text-white/70 focus:bg-white/20 focus:border-white/40"
            />
          </div>
        </div>
        
        {/* Quick filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {quickFilters.map((filter) => (
            <Button
              key={filter.id}
              variant="outline"
              className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/50"
            >
              <span className="mr-2">{filter.icon}</span>
              {filter.label}
            </Button>
          ))}
        </div>
        
        {/* CTA Principal */}
        <Button 
          size="lg" 
          className="bg-brand-gold hover:bg-brand-gold/90 text-black font-semibold px-8 py-4 text-lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          {locale === "ar" ? "نشر صفقة" : "Poster un deal"}
        </Button>
      </div>
    </section>
  )
}
