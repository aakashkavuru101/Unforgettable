// GET    /api/account         — export all user data (GDPR right to access)
// DELETE /api/account         — delete account + all data (GDPR right to erasure)

import { requireSession, AuthRequiredError } from '@/lib/get-session';
import { ok, noContent, unauthorized, serverError } from '@/lib/api-response';
import { query, queryOne } from '@/lib/db';

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  created_at: Date;
}

interface ItemRow {
  id: string;
  type: string;
  title: string | null;
  content: string | null;
  source_url: string | null;
  state: string;
  created_at: Date;
}

export async function GET() {
  try {
    const session = await requireSession();
    const userId = session.user.id;

    const [user, items] = await Promise.all([
      queryOne<UserRow>('SELECT id, email, name, avatar_url, created_at FROM users WHERE id = $1', [
        userId,
      ]),
      query<ItemRow>(
        `SELECT id, type, title, content, source_url, state, created_at
         FROM saved_items
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId],
      ),
    ]);

    return ok({ user, items, exportedAt: new Date().toISOString() });
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    return serverError(err);
  }
}

export async function DELETE() {
  try {
    const session = await requireSession();
    // CASCADE on users → sessions, accounts, saved_items, ocr_jobs
    await query('DELETE FROM users WHERE id = $1', [session.user.id]);
    return noContent();
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    return serverError(err);
  }
}
