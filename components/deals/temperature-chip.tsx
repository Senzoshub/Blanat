import { Flame } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface TemperatureChipProps {
  temperature: number // 0-500 scale
  locale: string
}

export function TemperatureChip({ temperature, locale }: TemperatureChipProps) {
  const isRTL = locale === "ar"
  
  // Déterminer la couleur selon la température
  let bgColor = "bg-blue-100 text-blue-700 border-blue-200"
  let iconColor = "text-blue-600"
  
  if (temperature > 200) {
    bgColor = "bg-orange-100 text-orange-700 border-orange-200"
    iconColor = "text-orange-600"
  }
  if (temperature > 350) {
    bgColor = "bg-red-100 text-red-700 border-red-200"
    iconColor = "text-red-600"
  }
  if (temperature > 450) {
    bgColor = "bg-brand-gold/20 text-brand-gold border-brand-gold/30"
    iconColor = "text-brand-gold"
  }

  return (
    <Badge 
      variant="outline" 
      className={`${bgColor} border font-medium flex items-center gap-1 px-2 py-1`}
    >
      <Flame className={`h-3 w-3 ${iconColor}`} />
      <span className="text-sm font-bold">{temperature}°</span>
    </Badge>
  )
}
