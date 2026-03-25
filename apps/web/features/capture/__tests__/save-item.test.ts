// Unit tests for saveItem — mocks the db module to avoid needing a real DB.

jest.mock('@/lib/db', () => ({
  queryOne: jest.fn(),
  query: jest.fn(),
}));

import { queryOne, query } from '@/lib/db';
import { saveItem } from '../api/save-item';
import type { SaveItemInput } from '../types';

const mockedQueryOne = queryOne as jest.MockedFunction<typeof queryOne>;
const mockedQuery = query as jest.MockedFunction<typeof query>;

const fakeRow = {
  id: 'item-1',
  user_id: 'user-1',
  type: 'text' as const,
  title: 'Test note',
  content: 'Hello world',
  source_url: null,
  file_path: null,
  mime_type: null,
  size_bytes: null,
  state: 'absorbed' as const,
  error_message: null,
  created_at: new Date('2026-01-01'),
  updated_at: new Date('2026-01-01'),
};

describe('saveItem', () => {
  beforeEach(() => jest.clearAllMocks());

  it('inserts a text item and returns an absorbed SavedItem', async () => {
    mockedQueryOne.mockResolvedValueOnce(fakeRow);

    const input: SaveItemInput = { type: 'text', title: 'Test note', content: 'Hello world' };
    const item = await saveItem('user-1', input);

    expect(item.id).toBe('item-1');
    expect(item.state).toBe('absorbed');
    expect(item.userId).toBe('user-1');
    // No OCR job should be enqueued for text items
    expect(mockedQuery).not.toHaveBeenCalled();
  });

  it('sets state to ocr_pending and enqueues OCR job for image items', async () => {
    const imageRow = {
      ...fakeRow,
      type: 'image' as const,
      state: 'ocr_pending' as const,
      file_path: '/uploads/img.png',
    };
    mockedQueryOne.mockResolvedValueOnce(imageRow);
    mockedQuery.mockResolvedValueOnce([]);

    const input: SaveItemInput = {
      type: 'image',
      filePath: '/uploads/img.png',
      mimeType: 'image/png',
    };
    const item = await saveItem('user-1', input);

    expect(item.state).toBe('ocr_pending');
    expect(mockedQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO ocr_jobs'),
      expect.arrayContaining(['item-1']),
    );
  });

  it('throws if db insert fails', async () => {
    mockedQueryOne.mockResolvedValueOnce(null);
    const input: SaveItemInput = { type: 'text', content: 'hi' };
    await expect(saveItem('user-1', input)).rejects.toThrow('Failed to insert saved item');
  });
});
