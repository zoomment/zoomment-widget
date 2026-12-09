import { describe, it, expect, beforeEach } from 'vitest';
import { getSecret, hasSecret, saveSecret, removeSecret, SECRETS_KEY } from '../src/utils/secrets';

describe('secret store', () => {
  beforeEach(() => localStorage.clear());

  it('saves, reads and removes secrets under a namespaced key', () => {
    saveSecret('c1', 's1');
    expect(getSecret('c1')).toBe('s1');
    expect(hasSecret('c1')).toBe(true);
    expect(JSON.parse(localStorage.getItem(SECRETS_KEY)!)).toEqual({ c1: 's1' });
    removeSecret('c1');
    expect(hasSecret('c1')).toBe(false);
  });

  it('survives corrupt storage', () => {
    localStorage.setItem(SECRETS_KEY, '{not json');
    expect(getSecret('x')).toBeUndefined();
    saveSecret('x', 'y');
    expect(getSecret('x')).toBe('y');
  });
});
