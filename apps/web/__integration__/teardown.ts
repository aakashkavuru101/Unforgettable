import { Pool } from 'pg';

export default async function globalTeardown() {
  const url = process.env['DATABASE_URL'];
  if (!url) return;

  const pool = new Pool({ connectionString: url });

  // Clean all test data but keep schema
  await pool.query(`
    TRUNCATE TABLE ocr_jobs, saved_items, sessions, accounts, verification_tokens, users
    RESTART IDENTITY CASCADE
  `);

  await pool.end();
}
