// ─── Full-Text Search Query Builder ───────────────────────────────────────────
// Translates a raw user query string into a PostgreSQL tsquery expression.
// Uses `plainto_tsquery` for plain keyword queries to avoid SQL injection
// surface area from tsquery operators.

const MAX_QUERY_LENGTH = 500;
const MAX_TERMS = 20;

export interface ParsedQuery {
  /** Safe string to pass directly to plainto_tsquery / phraseto_tsquery */
  normalized: string;
  /** Individual tokens for headline highlighting */
  terms: string[];
  isEmpty: boolean;
}

/**
 * Normalise a raw search string into a safe query.
 * - Strips SQL-significant tsquery characters (!, &, |, :, *)
 * - Trims excess whitespace
 * - Limits total length and term count
 */
export function parseQuery(raw: string): ParsedQuery {
  const truncated = raw.slice(0, MAX_QUERY_LENGTH).trim();

  // Remove tsquery operator characters to prevent injection via to_tsquery()
  const cleaned = truncated.replace(/[!&|:*<>()]/g, ' ');

  const terms = cleaned.split(/\s+/).filter(Boolean).slice(0, MAX_TERMS);

  const normalized = terms.join(' ');

  return {
    normalized,
    terms,
    isEmpty: terms.length === 0,
  };
}

/**
 * Returns the PostgreSQL FTS configuration name to use.
 * Extend this to support per-user language preferences.
 */
export function ftsConfig(): string {
  return 'english';
}
