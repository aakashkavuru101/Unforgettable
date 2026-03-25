jest.mock('@/lib/db', () => ({ query: jest.fn() }));

import { query } from '@/lib/db';
import { searchItems } from '../api/search-items';

const mockedQuery = query as jest.MockedFunction<typeof query>;

const fakeRow = {
  id: 'item-1',
  user_id: 'user-1',
  type: 'text',
  title: 'Quarterly review',
  content: 'Q1 goals and results',
  source_url: null,
  file_path: null,
  mime_type: null,
  size_bytes: null,
  state: 'absorbed',
  error_message: null,
  created_at: new Date('2026-01-01'),
  updated_at: new Date('2026-01-01'),
  rank: 0.5,
  headline: 'Q1 <b>goals</b> and results',
  total_count: 1,
};

describe('searchItems', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns paginated search results', async () => {
    mockedQuery.mockResolvedValueOnce([fakeRow]);

    const result = await searchItems('user-1', 'goals', 1, 20);

    expect(result.total).toBe(1);
    expect(result.data).toHaveLength(1);
    expect(result.data[0]?.item.title).toBe('Quarterly review');
    expect(result.data[0]?.headline).toBe('Q1 <b>goals</b> and results');
  });

  it('returns empty result for blank query', async () => {
    const result = await searchItems('user-1', '   ', 1, 20);
    expect(result.data).toHaveLength(0);
    expect(result.total).toBe(0);
    expect(mockedQuery).not.toHaveBeenCalled();
  });

  it('passes userId as first parameter to prevent cross-user access', async () => {
    mockedQuery.mockResolvedValueOnce([]);
    await searchItems('user-42', 'anything', 1, 20);
    const callArgs = mockedQuery.mock.calls[0];
    expect(callArgs?.[1]?.[0]).toBe('user-42');
  });
});
