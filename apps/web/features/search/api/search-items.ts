// ─── Search Items ─────────────────────────────────────────────────────────────
// Full-text search over saved_items using PostgreSQL tsvector.
// Uses plainto_tsquery — no raw user input reaches the SQL engine as operators.

import { query } from '@/lib/db';
import { parseQuery, ftsConfig } from '@unforgettable/search';
import type { SearchResult, SavedItem, PaginatedResponse } from '@unforgettable/shared';

interface DbSearchRow {
  id: string;
  user_id: string;
  type: SavedItem['type'];
  title: string | null;
  content: string | null;
  source_url: string | null;
  file_path: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  state: SavedItem['state'];
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
  rank: number;
  headline: string | null;
  total_count: number;
}

export async function searchItems(
  userId: string,
  rawQuery: string,
  page: number,
  limit: number,
): Promise<PaginatedResponse<SearchResult>> {
  const parsed = parseQuery(rawQuery);

  if (parsed.isEmpty) {
    return { data: [], total: 0, page, limit };
  }

  const offset = (page - 1) * limit;
  const config = ftsConfig();

  const rows = await query<DbSearchRow>(
    `SELECT
       id, user_id, type, title, content, source_url, file_path,
       mime_type, size_bytes, state, error_message, created_at, updated_at,
       ts_rank(search_vector, plainto_tsquery($3, $2)) AS rank,
       ts_headline($3, coalesce(content, title, ''),
         plainto_tsquery($3, $2),
         'MaxWords=30, MinWords=10, ShortWord=3'
       ) AS headline,
       COUNT(*) OVER () AS total_count
     FROM saved_items
     WHERE user_id = $1
       AND search_vector @@ plainto_tsquery($3, $2)
     ORDER BY rank DESC, created_at DESC
     LIMIT $4 OFFSET $5`,
    [userId, parsed.normalized, config, limit, offset],
  );

  const total = rows[0] ? Number(rows[0].total_count) : 0;

  const data: SearchResult[] = rows.map((row) => ({
    item: {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      title: row.title,
      content: row.content,
      sourceUrl: row.source_url,
      filePath: row.file_path,
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      state: row.state,
      errorMessage: row.error_message,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
    rank: Number(row.rank),
    headline: row.headline,
  }));

  return { data, total, page, limit };
}
