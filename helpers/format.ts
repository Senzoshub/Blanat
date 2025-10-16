/**
 * Format a number as MAD currency with thin space as thousands separator
 * @param n - The number to format
 * @returns Formatted string like "3 899 MAD"
 */
export function formatMAD(n: number): string {
  // Use non-breaking thin space (U+202F) as thousands separator
  const formatted = n.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
  return `${formatted} MAD`;
}

/**
 * Calculate discount percentage between old and new price
 * @param oldPrice - Original price
 * @param newPrice - Current price
 * @returns Discount percentage as integer (e.g., 56 for 56%)
 */
export function discount(oldPrice: number, newPrice: number): number {
  if (oldPrice <= 0 || newPrice >= oldPrice) return 0;
  return Math.round(((oldPrice - newPrice) / oldPrice) * 100);
}

