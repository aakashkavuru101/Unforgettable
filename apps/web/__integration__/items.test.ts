// Integration tests for /api/items and /api/search
// Requires a running PostgreSQL at DATABASE_URL.
// Run with: pnpm --filter web test:integration

import { Pool } from 'pg';
import { saveItem } from '@/features/capture/api/save-item';
import { listItems, updateItem, deleteItem } from '@/features/library/api/get-items';
import { searchItems } from '@/features/search/api/search-items';

let pool: Pool;
let userId: string;

beforeAll(async () => {
  pool = new Pool({ connectionString: process.env['DATABASE_URL'] });

  // Create a test user
  const result = await pool.query<{ id: string }>(
    `INSERT INTO users (email, name) VALUES ('test@example.com', 'Test User')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
  );
  userId = result.rows[0]!.id;
});

afterAll(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', ['test@example.com']);
  await pool.end();
});

describe('saveItem', () => {
  it('creates a text item in absorbed state', async () => {
    const item = await saveItem(userId, {
      type: 'text',
      title: 'Integration test note',
      content: 'PostgreSQL full-text search rocks',
    });

    expect(item.id).toBeTruthy();
    expect(item.state).toBe('absorbed');
    expect(item.title).toBe('Integration test note');
  });

  it('creates a URL item', async () => {
    const item = await saveItem(userId, {
      type: 'url',
      title: 'GitHub',
      sourceUrl: 'https://github.com',
    });

    expect(item.type).toBe('url');
    expect(item.sourceUrl).toBe('https://github.com');
  });
});

describe('listItems', () => {
  it("returns only the requesting user's items", async () => {
    const result = await listItems(userId, { page: 1, limit: 50 });
    expect(result.data.every((i) => i.userId === userId)).toBe(true);
  });

  it('paginates correctly', async () => {
    const page1 = await listItems(userId, { page: 1, limit: 1 });
    const page2 = await listItems(userId, { page: 2, limit: 1 });
    expect(page1.data[0]?.id).not.toBe(page2.data[0]?.id);
  });
});

describe('searchItems', () => {
  it('finds items by title keyword', async () => {
    const result = await searchItems(userId, 'Integration test note', 1, 20);
    expect(result.data.length).toBeGreaterThan(0);
    expect(result.data[0]?.item.title).toBe('Integration test note');
  });

  it('returns empty for blank query without hitting the DB', async () => {
    const result = await searchItems(userId, '   ', 1, 20);
    expect(result.data).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it("does not return another user's items", async () => {
    const result = await searchItems('00000000-0000-0000-0000-000000000000', 'PostgreSQL', 1, 20);
    expect(result.data).toHaveLength(0);
  });
});

describe('updateItem', () => {
  it('updates title and state', async () => {
    const created = await saveItem(userId, { type: 'text', title: 'Old title' });
    const updated = await updateItem(userId, created.id, { title: 'New title', state: 'absorbed' });
    expect(updated?.title).toBe('New title');
    expect(updated?.state).toBe('absorbed');
  });

  it('returns null for wrong userId', async () => {
    const created = await saveItem(userId, { type: 'text', title: 'Mine' });
    const result = await updateItem('00000000-0000-0000-0000-000000000000', created.id, {
      title: 'Stolen',
    });
    expect(result).toBeNull();
  });
});

describe('deleteItem', () => {
  it('deletes own item', async () => {
    const created = await saveItem(userId, { type: 'text', content: 'delete me' });
    const ok = await deleteItem(userId, created.id);
    expect(ok).toBe(true);
  });

  it('returns false for wrong userId', async () => {
    const created = await saveItem(userId, { type: 'text', content: 'mine' });
    const ok = await deleteItem('00000000-0000-0000-0000-000000000000', created.id);
    expect(ok).toBe(false);
  });
});
