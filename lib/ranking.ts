/**
 * Ranking algorithms for deals (Reddit-style hot score)
 * Based on Wilson score interval and time decay
 */

/**
 * Wilson score interval for confidence-based ranking
 * Returns a score between 0 and 1
 */
export function wilson(ups: number, downs: number): number {
  if (ups + downs === 0) return 0;
  
  const n = ups + downs;
  const p = ups / n;
  const z = 1.96; // 95% confidence interval
  
  const score = (p + (z * z) / (2 * n) - z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n)) / (1 + z * z / n);
  
  return Math.max(0, Math.min(1, score));
}

/**
 * Time decay factor (newer posts get higher scores)
 * Returns a multiplier between 0 and 1
 */
export function timeDecay(ageHours: number): number {
  // Decay over 24 hours (half-life of ~6 hours)
  const halfLife = 6;
  return Math.exp(-Math.log(2) * ageHours / halfLife);
}

/**
 * Calculate hot score for a deal
 * Combines Wilson score with time decay
 */
export function scoreHot({ ups, downs, ageHours }: { ups: number; downs: number; ageHours: number }): number {
  const wilsonScore = wilson(ups, downs);
  const decay = timeDecay(ageHours);
  
  // Combine scores with weights
  const hotScore = (wilsonScore * 0.7 + decay * 0.3) * 1000;
  
  return Math.round(hotScore);
}

/**
 * Convert hot score to temperature (0-500°C)
 * Used for visual representation
 */
export function toTemperature(hotScore: number): number {
  // Map hotScore (0-1000) to temperature (0-500°C)
  const temp = Math.min(500, Math.max(0, hotScore / 2));
  return Math.round(temp);
}

/**
 * Get vote counts from vote array
 */
export function getVoteCounts(votes: Array<{ delta: number }>): { ups: number; downs: number } {
  return votes.reduce(
    (acc, vote) => {
      if (vote.delta > 0) acc.ups++;
      else if (vote.delta < 0) acc.downs++;
      return acc;
    },
    { ups: 0, downs: 0 }
  );
}

/**
 * Calculate age in hours from timestamp
 */
export function getAgeHours(timestamp: Date): number {
  const now = new Date();
  const diffMs = now.getTime() - timestamp.getTime();
  return diffMs / (1000 * 60 * 60); // Convert to hours
}

/**
 * Compute hot score for a deal with all data
 */
export function computeHotScore(
  votes: Array<{ delta: number }>,
  createdAt: Date
): { hotScore: number; temperature: number; ups: number; downs: number } {
  const { ups, downs } = getVoteCounts(votes);
  const ageHours = getAgeHours(createdAt);
  const hotScore = scoreHot({ ups, downs, ageHours });
  const temperature = toTemperature(hotScore);
  
  return { hotScore, temperature, ups, downs };
}

/**
 * Sort deals by hot score (descending)
 */
export function sortByHot<T extends { hotScore: number }>(deals: T[]): T[] {
  return [...deals].sort((a, b) => b.hotScore - a.hotScore);
}

/**
 * Sort deals by temperature (descending)
 */
export function sortByTemperature<T extends { temperature: number }>(deals: T[]): T[] {
  return [...deals].sort((a, b) => b.temperature - a.temperature);
}

export function hotScore(ups: number, downs: number, reference: Date): number {
  const ageHours = getAgeHours(reference);
  return scoreHot({ ups, downs, ageHours });
}

export function temperature(ups: number, downs: number): number {
  const hot = scoreHot({ ups, downs, ageHours: 0 });
  return toTemperature(hot);
}

export function computeScores(
  votes: Array<{ delta: number }>,
  createdAt: Date
) {
  const result = computeHotScore(votes, createdAt);
  return {
    hotScore: result.hotScore,
    temperature: result.temperature,
    votesCount: result.ups + result.downs,
    ups: result.ups,
    downs: result.downs,
  };
}
