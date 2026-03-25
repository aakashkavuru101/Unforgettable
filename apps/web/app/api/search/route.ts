// GET /api/search?q=<query>&page=1&limit=20

import { type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { requireSession, AuthRequiredError } from '@/lib/get-session';
import { ok, badRequest, unauthorized, serverError } from '@/lib/api-response';
import { searchQuerySchema } from '@/features/search/types';
import { searchItems } from '@/features/search/api/search-items';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const { q, page, limit } = searchQuerySchema.parse(params);
    const result = await searchItems(session.user.id, q, page, limit);
    return ok(result);
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    if (err instanceof ZodError) return badRequest(err.errors[0]?.message ?? 'Invalid query');
    return serverError(err);
  }
}
