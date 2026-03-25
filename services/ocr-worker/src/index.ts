// ─── OCR Worker Entry Point ───────────────────────────────────────────────────
// Listens for PostgreSQL NOTIFY events (ocr_job_created) and falls back to
// polling every 30 seconds to handle any missed notifications.

import { pool } from './db.js';
import { processPendingJobs } from './processor.js';

const POLL_INTERVAL_MS = 30_000;

async function main(): Promise<void> {
  console.warn('[ocr-worker] starting');

  // Subscribe to NOTIFY channel
  const notifyClient = await pool.connect();
  await notifyClient.query('LISTEN ocr_job_created');

  notifyClient.on('notification', (msg) => {
    if (msg.channel === 'ocr_job_created') {
      void processPendingJobs();
    }
  });

  // Fallback polling loop
  setInterval(() => {
    void processPendingJobs();
  }, POLL_INTERVAL_MS);

  // Drain any jobs that arrived before we connected
  await processPendingJobs();

  console.warn('[ocr-worker] ready — listening for jobs');
}

main().catch((err) => {
  console.error('[ocr-worker] fatal error:', err);
  process.exit(1);
});
