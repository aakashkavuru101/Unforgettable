// PATCH  /api/items/:id  — update title, content, or state
// DELETE /api/items/:id  — soft-delete (hard delete) an item

import { type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { requireSession, AuthRequiredError } from '@/lib/get-session';
import { ok, noContent, badRequest, unauthorized, notFound, serverError } from '@/lib/api-response';
import { updateItemSchema } from '@/features/library/types';
import { updateItem, deleteItem } from '@/features/library/api/get-items';

interface RouteParams {
  params: { id: string };
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const input = updateItemSchema.parse(body);
    const item = await updateItem(session.user.id, params.id, input);
    if (!item) return notFound('Item');
    return ok({ item });
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    if (err instanceof ZodError) return badRequest(err.errors[0]?.message ?? 'Invalid input');
    return serverError(err);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireSession();
    const deleted = await deleteItem(session.user.id, params.id);
    if (!deleted) return notFound('Item');
    return noContent();
  } catch (err) {
    if (err instanceof AuthRequiredError) return unauthorized();
    return serverError(err);
  }
}
