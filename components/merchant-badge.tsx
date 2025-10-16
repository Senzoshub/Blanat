interface MerchantBadgeProps {
  name: string
  logo?: string
  size?: "sm" | "md" | "lg"
}

export default function MerchantBadge({ name, logo, size = "md" }: MerchantBadgeProps) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base"
  }
  
  const textSizeClasses = {
    sm: "text-xs",
    md: "text-sm", 
    lg: "text-base"
  }
  
  const getInitials = (merchantName: string) => {
    return merchantName
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }
  
  return (
    <div className="flex items-center gap-2">
      {logo ? (
        <img
          src={logo}
          alt={name}
          className={`${sizeClasses[size]} rounded-full object-cover`}
        />
      ) : (
        <div className={`${sizeClasses[size]} bg-brand-blue text-white rounded-full flex items-center justify-center font-semibold`}>
          {getInitials(name)}
        </div>
      )}
      <span className={`${textSizeClasses[size]} font-medium text-gray-700`}>
        {name}
      </span>
    </div>
  )
}
