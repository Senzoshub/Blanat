"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type Props = { 
  value: number; // 0..500
};

export function TemperaturePill({ value }: Props) {
  const [prevValue, setPrevValue] = useState(value);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  // Detect value changes for pop animation
  useEffect(() => {
    if (value !== prevValue) {
      setShouldAnimate(true);
      setPrevValue(value);
      
      // Reset animation flag after animation completes
      const timer = setTimeout(() => setShouldAnimate(false), 300);
      return () => clearTimeout(timer);
    }
  }, [value, prevValue]);

  // Color scale based on temperature
  const getColorClasses = (temp: number) => {
    if (temp >= 250) {
      // Hot: gold
      return "from-brand-gold/80 to-brand-gold text-white";
    }
    if (temp >= 120) {
      // Warm: terracotta
      return "from-brand-terracotta/80 to-brand-terracotta text-white";
    }
    // Cool: blue
    return "from-brand-blue/80 to-brand-blue text-white";
  };

  const displayValue = Math.min(Math.max(Math.round(value), 0), 500);
  const colorClasses = getColorClasses(displayValue);

  return (
    <motion.div 
      animate={shouldAnimate ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r ${colorClasses} text-xs font-medium shadow-md`}
      aria-label={`Température du deal: ${displayValue} degrés`}
    >
      <span className="text-sm">🔥</span>
      <span>{displayValue}°</span>
    </motion.div>
  );
}

export default TemperaturePill;

