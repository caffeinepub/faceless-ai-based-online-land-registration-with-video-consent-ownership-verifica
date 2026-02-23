/**
 * Simulates face matching logic since real AI is not available.
 * Returns a mock similarity score between 0-100.
 */
export function simulateFaceMatch(): number {
  // Generate a score between 50-95 with bias towards higher scores
  const baseScore = 60;
  const variance = 35;
  const randomScore = baseScore + Math.random() * variance;
  
  return Math.round(randomScore);
}
