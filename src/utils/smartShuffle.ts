/**
 * Smart Shuffle: Fisher-Yates shuffle that avoids repeating recently-played songs.
 * The history window is proportional to library size — roughly 40% of the library
 * is kept "off-limits" at any moment so you won't hear the same song twice in a row
 * or even in the near future.
 */

const HISTORY_RATIO = 0.4; // protect this fraction of the library from repeat picks

export function buildSmartQueue(
  allIndices: number[],
  currentIndex: number,
  recentHistory: number[]
): number[] {
  const historyWindow = Math.max(3, Math.floor(allIndices.length * HISTORY_RATIO));
  const recentSet = new Set([currentIndex, ...recentHistory.slice(-historyWindow)]);

  // Eligible songs are everything not in the recent set
  let eligible = allIndices.filter(i => !recentSet.has(i));

  // If we've played almost everything, relax the restriction (keep only the last 3)
  if (eligible.length < 2) {
    const hardBlock = new Set([currentIndex, ...recentHistory.slice(-2)]);
    eligible = allIndices.filter(i => !hardBlock.has(i));
  }

  // Fisher-Yates shuffle on eligible songs
  const shuffled = [...eligible];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export function pickNext(
  queue: number[],
  allIndices: number[],
  currentIndex: number,
  recentHistory: number[]
): { next: number; remainingQueue: number[] } {
  if (queue.length > 0) {
    const [next, ...rest] = queue;
    return { next, remainingQueue: rest };
  }
  // Rebuild queue when exhausted
  const fresh = buildSmartQueue(allIndices, currentIndex, recentHistory);
  const [next, ...rest] = fresh;
  return { next: next ?? 0, remainingQueue: rest };
}
