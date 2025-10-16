/**
 * RTL (Right-to-Left) utilities and hooks
 * 
 * Usage:
 * ```tsx
 * const { isRTL, dir, flip } = useRTL(locale)
 * 
 * <div dir={dir}>
 *   <ChevronRight className={flip("rotate-0", "rotate-180")} />
 * </div>
 * ```
 */

export function useRTL(locale?: string) {
  const isRTL = locale === "ar";
  const dir = isRTL ? "rtl" : "ltr";

  /**
   * Flip values based on RTL
   */
  const flip = <T,>(ltr: T, rtl: T): T => {
    return isRTL ? rtl : ltr;
  };

  /**
   * Get directional class names
   */
  const dirClass = (ltrClass: string, rtlClass: string) => {
    return isRTL ? rtlClass : ltrClass;
  };

  return {
    isRTL,
    dir,
    flip,
    dirClass,
  };
}

/**
 * Get RTL-aware padding/margin classes
 */
export function rtlSpacing(locale?: string) {
  const isRTL = locale === "ar";

  return {
    pl: (value: string) => (isRTL ? `pr-${value}` : `pl-${value}`),
    pr: (value: string) => (isRTL ? `pl-${value}` : `pr-${value}`),
    ml: (value: string) => (isRTL ? `mr-${value}` : `ml-${value}`),
    mr: (value: string) => (isRTL ? `ml-${value}` : `mr-${value}`),
    "text-left": isRTL ? "text-right" : "text-left",
    "text-right": isRTL ? "text-left" : "text-right",
  };
}

/**
 * RTL-aware chevron rotation
 */
export function rtlChevron(locale?: string, direction: "left" | "right" | "up" | "down" = "right") {
  const isRTL = locale === "ar";

  const rotations: Record<string, string> = {
    right: isRTL ? "rotate-180" : "",
    left: isRTL ? "" : "rotate-180",
    up: "",
    down: "",
  };

  return rotations[direction] || "";
}

/**
 * Get localized text alignment
 */
export function rtlAlign(locale?: string, align: "left" | "right" | "center" = "left") {
  const isRTL = locale === "ar";

  if (align === "center") return "text-center";
  if (align === "left") return isRTL ? "text-right" : "text-left";
  if (align === "right") return isRTL ? "text-left" : "text-right";

  return "text-left";
}

