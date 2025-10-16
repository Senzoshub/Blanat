interface TemperatureBarProps {
  temperature: number // 0-500
  size?: "sm" | "md" | "lg"
}

export default function TemperatureBar({ temperature, size = "md" }: TemperatureBarProps) {
  const percentage = Math.min(Math.max((temperature / 500) * 100, 0), 100)
  
  const sizeClasses = {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3"
  }
  
  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4", 
    lg: "w-5 h-5"
  }
  
  // Couleurs basées sur la température
  const getBarColor = (temp: number) => {
    if (temp < 100) return "bg-blue-400"
    if (temp < 200) return "bg-green-400"
    if (temp < 300) return "bg-yellow-400"
    if (temp < 400) return "bg-orange-400"
    return "bg-red-500"
  }
  
  const getFireIcon = (temp: number) => {
    if (temp < 100) return "❄️"
    if (temp < 200) return "🌱"
    if (temp < 300) return "🔥"
    if (temp < 400) return "🔥🔥"
    return "🔥🔥🔥"
  }
  
  return (
    <div className="flex items-center gap-2">
      <span className={`${iconSizes[size]} text-sm`}>
        {getFireIcon(temperature)}
      </span>
      <div className={`flex-1 bg-gray-200 rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <div
          className={`h-full transition-all duration-300 ease-out ${getBarColor(temperature)}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs font-medium text-gray-600 min-w-[2.5rem] text-right">
        {temperature}°
      </span>
    </div>
  )
}
