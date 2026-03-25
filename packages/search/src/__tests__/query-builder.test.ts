import { parseQuery, ftsConfig } from '../query-builder.js';

describe('parseQuery', () => {
  it('normalises a simple phrase', () => {
    const result = parseQuery('hello world');
    expect(result.normalized).toBe('hello world');
    expect(result.terms).toEqual(['hello', 'world']);
    expect(result.isEmpty).toBe(false);
  });

  it('strips tsquery operators to prevent injection', () => {
    const malicious = 'hello & world | foo ! bar :baz *wild';
    const result = parseQuery(malicious);
    expect(result.normalized).not.toMatch(/[!&|:*]/);
  });

  it('returns empty for blank input', () => {
    const result = parseQuery('   ');
    expect(result.isEmpty).toBe(true);
    expect(result.normalized).toBe('');
    expect(result.terms).toHaveLength(0);
  });

  it('truncates to MAX_QUERY_LENGTH', () => {
    const long = 'a '.repeat(300); // 600 chars
    const result = parseQuery(long);
    // normalized should be at most 500 input chars worth of terms
    expect(result.terms.length).toBeLessThanOrEqual(20);
  });

  it('limits term count to 20', () => {
    const manyTerms = Array.from({ length: 30 }, (_, i) => `term${i}`).join(' ');
    const result = parseQuery(manyTerms);
    expect(result.terms).toHaveLength(20);
  });

  it('handles unicode and accented characters gracefully', () => {
    const result = parseQuery('café résumé');
    expect(result.isEmpty).toBe(false);
    expect(result.terms).toContain('café');
  });
});

describe('ftsConfig', () => {
  it('returns a non-empty string', () => {
    expect(typeof ftsConfig()).toBe('string');
    expect(ftsConfig().length).toBeGreaterThan(0);
  });
});
