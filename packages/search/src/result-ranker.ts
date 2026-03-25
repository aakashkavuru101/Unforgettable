// ─── Result Ranker ────────────────────────────────────────────────────────────
// Helpers for ranking/sorting search results returned from PostgreSQL.
// PostgreSQL already ranks via ts_rank; these utilities allow secondary
// client-side re-ranking if needed.

import type { SearchResult } from '@unforgettable/shared';

/**
 * Sort search results by rank descending, then by most recently created.
 * This is a no-op if PostgreSQL already returns results in this order,
 * but acts as a safety net for multi-source result merging.
 */
export function rankResults(results: SearchResult[]): SearchResult[] {
  return [...results].sort((a, b) => {
    const rankDiff = b.rank - a.rank;
    if (rankDiff !== 0) return rankDiff;
    return b.item.createdAt.getTime() - a.item.createdAt.getTime();
  });
}
