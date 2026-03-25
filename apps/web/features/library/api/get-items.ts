// ─── Library — Get Items ──────────────────────────────────────────────────────

import { query, queryOne } from '@/lib/db';
import type { SavedItem, PaginatedResponse } from '@unforgettable/shared';
import type { DbSavedItem } from '@/features/capture/api/save-item';
import { rowToItem } from '@/features/capture/api/save-item';
import type { ListItemsQuery, UpdateItemInput } from '../types';

interface DbCountRow extends DbSavedItem {
  total_count: number;
}

export async function listItems(
  userId: string,
  opts: ListItemsQuery,
): Promise<PaginatedResponse<SavedItem>> {
  const offset = (opts.page - 1) * opts.limit;

  // Build optional filter clauses — all user-supplied enum values are already
  // validated by Zod, so interpolation is safe here (no raw user strings).
  const conditions: string[] = ['user_id = $1'];
  const params: unknown[] = [userId];
  let idx = 2;

  if (opts.type) {
    conditions.push(`type = $${idx++}`);
    params.push(opts.type);
  }
  if (opts.state) {
    conditions.push(`state = $${idx++}`);
    params.push(opts.state);
  }

  params.push(opts.limit, offset);

  const rows = await query<DbCountRow>(
    `SELECT *, COUNT(*) OVER () AS total_count
     FROM saved_items
     WHERE ${conditions.join(' AND ')}
     ORDER BY created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    params,
  );

  const total = rows[0] ? Number(rows[0].total_count) : 0;

  return {
    data: rows.map(rowToItem),
    total,
    page: opts.page,
    limit: opts.limit,
  };
}

export async function getItem(userId: string, itemId: string): Promise<SavedItem | null> {
  const row = await queryOne<DbSavedItem>(
    'SELECT * FROM saved_items WHERE id = $1 AND user_id = $2',
    [itemId, userId],
  );
  return row ? rowToItem(row) : null;
}

export async function updateItem(
  userId: string,
  itemId: string,
  input: UpdateItemInput,
): Promise<SavedItem | null> {
  const sets: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  if (input.title !== undefined) {
    sets.push(`title = $${idx++}`);
    params.push(input.title);
  }
  if (input.content !== undefined) {
    sets.push(`content = $${idx++}`);
    params.push(input.content);
  }
  if (input.state !== undefined) {
    sets.push(`state = $${idx++}`);
    params.push(input.state);
  }

  if (sets.length === 0) return getItem(userId, itemId);

  params.push(itemId, userId);

  const row = await queryOne<DbSavedItem>(
    `UPDATE saved_items
     SET ${sets.join(', ')}
     WHERE id = $${idx++} AND user_id = $${idx}
     RETURNING *`,
    params,
  );

  return row ? rowToItem(row) : null;
}

export async function deleteItem(userId: string, itemId: string): Promise<boolean> {
  const rows = await query('DELETE FROM saved_items WHERE id = $1 AND user_id = $2 RETURNING id', [
    itemId,
    userId,
  ]);
  return rows.length > 0;
}

export async function listAbsorbedItems(
  userId: string,
  opts: ListItemsQuery,
): Promise<PaginatedResponse<SavedItem>> {
  return listItems(userId, { ...opts, state: 'absorbed' });
}
