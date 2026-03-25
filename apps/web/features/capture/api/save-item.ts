// ─── Save Item ────────────────────────────────────────────────────────────────
// Creates a new saved_item row and, for image/file types, enqueues an OCR job.

import { query, queryOne } from '@/lib/db';
import type { SavedItem } from '@unforgettable/shared';
import type { SaveItemInput } from '../types';

const OCR_TYPES = new Set(['image', 'file']);

interface DbSavedItem {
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
}

function rowToItem(row: DbSavedItem): SavedItem {
  return {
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
  };
}

export async function saveItem(userId: string, input: SaveItemInput): Promise<SavedItem> {
  const needsOcr = OCR_TYPES.has(input.type) && input.filePath;
  const initialState = needsOcr ? 'ocr_pending' : 'absorbed';

  const row = await queryOne<DbSavedItem>(
    `INSERT INTO saved_items
       (user_id, type, title, content, source_url, file_path, mime_type, size_bytes, state)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      userId,
      input.type,
      input.title ?? null,
      input.content ?? null,
      input.sourceUrl ?? null,
      input.filePath ?? null,
      input.mimeType ?? null,
      input.sizeBytes ?? null,
      initialState,
    ],
  );

  if (!row) throw new Error('Failed to insert saved item');

  if (needsOcr) {
    // Fire-and-forget — OCR worker will pick this up via NOTIFY
    await query('INSERT INTO ocr_jobs (item_id) VALUES ($1)', [row.id]);
  }

  return rowToItem(row);
}

export { rowToItem };
export type { DbSavedItem };
