// GET /api/items/absorbed — list items in absorbed state (fully processed)

import { type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { requireSession, AuthRequiredError } from '@/lib/get-session';
import { ok, badRequest, unauthorized, serverError } from '@/lib/api-response';
import { listItemsQuerySchema } from '@/features/library/types';
import { listAbsorbedItems } from '@/features/library/api/get-items';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const opts = listItemsQuerySchema.parse(params);
    const result = await listAbsorbedItems(session.user.id, opts);
    return ok(result);
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    if (err instanceof ZodError) return badRequest(err.errors[0]?.message ?? 'Invalid query');
    return serverError(err);
  }
}
