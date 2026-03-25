// Runs once before all integration tests.
// Requires DATABASE_URL pointing at a running test database.

import { Pool } from 'pg';
import { readFileSync } from 'fs';
import { join } from 'path';

export default async function globalSetup() {
  const url = process.env['DATABASE_URL'];
  if (!url) throw new Error('DATABASE_URL must be set for integration tests');

  const pool = new Pool({ connectionString: url });

  // Apply schema
  const initSql = readFileSync(join(__dirname, '../../../docker/init.sql'), 'utf8');

  try {
    await pool.query(initSql);
  } catch {
    // Tables may already exist — that's fine in re-runs
  }

  await pool.end();
}
