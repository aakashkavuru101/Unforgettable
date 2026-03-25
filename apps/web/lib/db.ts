// ─── PostgreSQL Client ────────────────────────────────────────────────────────
// Single connection pool shared across the Next.js process.
// Never import this in client components — server-only.

import { Pool } from 'pg';

declare global {
  // Preserve pool across Next.js hot-reloads in development
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set');
  }

  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
}

// Reuse pool across hot-reloads in development
export const pool: Pool =
  process.env['NODE_ENV'] === 'development' ? (globalThis.__pgPool ??= createPool()) : createPool();

// Convenience wrapper — automatically releases the client
export async function query<T extends object = Record<string, unknown>>(
  text: string,
  values?: unknown[],
): Promise<T[]> {
  const result = await pool.query<T>(text, values);
  return result.rows;
}

export async function queryOne<T extends object = Record<string, unknown>>(
  text: string,
  values?: unknown[],
): Promise<T | null> {
  const rows = await query<T>(text, values);
  return rows[0] ?? null;
}
