// ─── API Response Helpers ─────────────────────────────────────────────────────
import { NextResponse } from 'next/server';
import type { ApiResponse } from '@unforgettable/shared';

export function ok<T>(data: T, status = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ success: true, data, error: null }, { status });
}

export function created<T>(data: T): NextResponse<ApiResponse<T>> {
  return ok(data, 201);
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function badRequest(message: string): NextResponse<ApiResponse<null>> {
  return NextResponse.json({ success: false, data: null, error: message }, { status: 400 });
}

export function unauthorized(): NextResponse<ApiResponse<null>> {
  return NextResponse.json({ success: false, data: null, error: 'Unauthorized' }, { status: 401 });
}

export function notFound(resource = 'Resource'): NextResponse<ApiResponse<null>> {
  return NextResponse.json(
    { success: false, data: null, error: `${resource} not found` },
    { status: 404 },
  );
}

export function serverError(err: unknown): NextResponse<ApiResponse<null>> {
  console.error('[API error]', err);
  return NextResponse.json(
    { success: false, data: null, error: 'Internal server error' },
    { status: 500 },
  );
}
