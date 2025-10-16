"use client";

import { cn } from "@/lib/utils";

type Props = {
  temperature: number;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
};

export function TemperaturePill({ temperature, size = "sm", showIcon = true }: Props) {
  const getTemperatureColor = (temp: number) => {
    if (temp >= 100) return "bg-red-500 text-white";
    if (temp >= 50) return "bg-orange-500 text-white";
    if (temp >= 20) return "bg-yellow-500 text-white";
    if (temp >= 0) return "bg-green-500 text-white";
    return "bg-blue-500 text-white";
  };

  const getIcon = (temp: number) => {
    if (temp >= 50) return "🔥";
    if (temp >= 20) return "🌡️";
    return "❄️";
  };

  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1.5",
    lg: "text-base px-4 py-2"
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        getTemperatureColor(temperature),
        sizeClasses[size]
      )}
    >
      {showIcon && (
        <span className="text-xs" aria-hidden="true">
          {getIcon(temperature)}
        </span>
      )}
      <span>{temperature}°C</span>
    </div>
  );
}
