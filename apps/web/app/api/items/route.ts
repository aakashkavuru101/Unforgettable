// GET  /api/items  — list items (paginated, filterable)
// POST /api/items  — create a new saved item

import { type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { requireSession, AuthRequiredError } from '@/lib/get-session';
import { ok, created, badRequest, unauthorized, serverError } from '@/lib/api-response';
import { saveItemSchema } from '@/features/capture/types';
import { listItemsQuerySchema } from '@/features/library/types';
import { saveItem } from '@/features/capture/api/save-item';
import { listItems } from '@/features/library/api/get-items';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const opts = listItemsQuerySchema.parse(params);
    const result = await listItems(session.user.id, opts);
    return ok(result);
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    if (err instanceof ZodError) return badRequest(err.errors[0]?.message ?? 'Invalid query');
    return serverError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = saveItemSchema.parse(body);
    const item = await saveItem(session.user.id, input);
    return created({ item });
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    if (err instanceof ZodError) return badRequest(err.errors[0]?.message ?? 'Invalid input');
    return serverError(err);
  }
}
