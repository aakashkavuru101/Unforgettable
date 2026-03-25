// ─── OCR Job Processor ────────────────────────────────────────────────────────
// Picks up pending OCR jobs from the database using FOR UPDATE SKIP LOCKED
// (prevents multiple worker instances racing on the same job) and processes
// each image with Tesseract.js.

import { createWorker } from 'tesseract.js';
import { pool, query, queryOne } from './db.js';

const MAX_ATTEMPTS = 3;

interface OcrJob {
  id: string;
  item_id: string;
  attempts: number;
}

interface SavedItemRow {
  id: string;
  file_path: string | null;
  mime_type: string | null;
}

export async function processPendingJobs(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Claim one pending job atomically
    const result = await client.query<OcrJob>(
      `SELECT id, item_id, attempts
       FROM ocr_jobs
       WHERE status = 'pending' AND attempts < $1
       ORDER BY created_at
       LIMIT 1
       FOR UPDATE SKIP LOCKED`,
      [MAX_ATTEMPTS],
    );

    const job = result.rows[0];
    if (!job) {
      await client.query('ROLLBACK');
      return;
    }

    // Mark as processing
    await client.query(
      `UPDATE ocr_jobs SET status = 'processing', attempts = attempts + 1 WHERE id = $1`,
      [job.id],
    );

    await client.query('COMMIT');

    // Fetch the item
    const item = await queryOne<SavedItemRow>(
      'SELECT id, file_path, mime_type FROM saved_items WHERE id = $1',
      [job.item_id],
    );

    if (!item?.file_path) {
      await failJob(job.id, job.item_id, 'No file_path on item');
      return;
    }

    await runOcr(job.id, job.item_id, item.file_path);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[ocr-worker] transaction error:', err);
  } finally {
    client.release();
  }
}

async function runOcr(jobId: string, itemId: string, filePath: string): Promise<void> {
  let worker;
  try {
    // Update item state to ocr_processing
    await query(`UPDATE saved_items SET state = 'ocr_processing' WHERE id = $1`, [itemId]);

    worker = await createWorker('eng');
    const { data } = await worker.recognize(filePath);
    const text = data.text.trim();

    // Write OCR result back to the item
    await query(`UPDATE saved_items SET content = $1, state = 'absorbed' WHERE id = $2`, [
      text,
      itemId,
    ]);

    // Mark job done
    await query(`UPDATE ocr_jobs SET status = 'done' WHERE id = $1`, [jobId]);

    console.warn(`[ocr-worker] job ${jobId} completed — ${text.length} chars extracted`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await failJob(jobId, itemId, message);
  } finally {
    await worker?.terminate();
  }
}

async function failJob(jobId: string, itemId: string, error: string): Promise<void> {
  await query(`UPDATE ocr_jobs SET status = 'failed', error = $2 WHERE id = $1`, [jobId, error]);
  await query(`UPDATE saved_items SET state = 'error', error_message = $2 WHERE id = $1`, [
    itemId,
    error,
  ]);
  console.error(`[ocr-worker] job ${jobId} failed: ${error}`);
}
