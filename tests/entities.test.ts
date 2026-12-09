import { describe, it, expect } from 'vitest';
import { decodeEntities } from '../src/utils/entities';

describe('decodeEntities', () => {
  it('decodes the entities the server escapes', () => {
    expect(decodeEntities('&amp; &lt; &gt; &quot; &#39; &#x27; &#X27;')).toBe(`& < > " ' ' '`);
  });

  it('decodes only one level (no double decoding)', () => {
    expect(decodeEntities('&amp;lt;script&amp;gt;')).toBe('&lt;script&gt;');
  });

  it('leaves unknown entities and plain text untouched', () => {
    expect(decodeEntities('a & b &foo; &#xZZ;')).toBe('a & b &foo; &#xZZ;');
    expect(decodeEntities('hello')).toBe('hello');
  });

  it('handles empty values', () => {
    expect(decodeEntities('')).toBe('');
    expect(decodeEntities(undefined)).toBe('');
    expect(decodeEntities(null)).toBe('');
  });

  it('handles out-of-range code points', () => {
    expect(decodeEntities('&#99999999;')).toBe('&#99999999;');
    expect(decodeEntities('&#128512;')).toBe('😀');
  });
});
