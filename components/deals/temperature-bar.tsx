import { getTemperatureColor, getTemperatureTier } from '@/lib/deals/ranking'
import { useTranslations } from 'next-intl'

interface TemperatureBarProps {
  temperature: number
  maxTemperature?: number
  showLabel?: boolean
  compact?: boolean
}

export function TemperatureBar({
  temperature,
  maxTemperature = 500,
  showLabel = true,
  compact = false
}: TemperatureBarProps) {
  const t = useTranslations('temperature')
  
  const tier = getTemperatureTier(temperature)
  const colorClass = getTemperatureColor(temperature)
  const percentage = Math.min((temperature / maxTemperature) * 100, 100)
  
  // Get emoji based on tier
  const emoji = tier === 'fire' ? '🔥🔥🔥' : 
                tier === 'hot' ? '🔥🔥' :
                tier === 'warm' ? '🔥' :
                tier === 'cold' ? '👍' : '❄️'
  
  // Background color based on tier
  const bgColorClass = 
    tier === 'fire' ? 'bg-red-500' :
    tier === 'hot' ? 'bg-orange-500' :
    tier === 'warm' ? 'bg-yellow-500' :
    'bg-blue-400'

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{emoji}</span>
        <span className={`font-bold text-sm ${colorClass}`}>
          {temperature}°
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      {/* Temperature display */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-2xl font-bold ${colorClass}`}>
            {temperature}°
          </span>
          <span className="text-lg">{emoji}</span>
        </div>
        {showLabel && (
          <span className="text-xs text-muted-foreground uppercase font-medium">
            {t(tier)}
          </span>
        )}
      </div>
      
      {/* Progress bar */}
      <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`absolute inset-y-0 start-0 ${bgColorClass} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

