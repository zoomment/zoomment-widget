import { describe, it, expect, beforeEach, vi } from 'vitest';
import Cookies from 'js-cookie';
import {
  decodeToken,
  isUsableToken,
  stripTokenParam,
  getToken,
  getPageUrl
} from '../src/utils/getToken';

const b64url = (obj: unknown) =>
  Buffer.from(JSON.stringify(obj))
    .toString('base64')
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
const makeToken = (payload: unknown) =>
  `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url(payload)}.sig`;
const future = Math.floor(Date.now() / 1000) + 3600;
const past = Math.floor(Date.now() / 1000) - 3600;

describe('token validation', () => {
  it('accepts a structurally valid JWT with id', () => {
    const t = makeToken({ id: 'u1', email: 'a@b.c', exp: future });
    expect(decodeToken(t)?.id).toBe('u1');
    expect(isUsableToken(t)).toBe(true);
  });

  it('rejects malformed tokens without throwing', () => {
    for (const t of [
      '',
      'abc',
      'a.b',
      'a.b.c',
      'x.%%%.y',
      makeToken('str'),
      `${b64url({})}.bm90IGpzb24.sig`
    ]) {
      expect(decodeToken(t)).toBeNull();
      expect(isUsableToken(t)).toBe(false);
    }
  });

  it('rejects tokens without id', () => {
    expect(decodeToken(makeToken({ email: 'a@b.c' }))).toBeNull();
  });

  it('treats expired tokens as unusable', () => {
    expect(isUsableToken(makeToken({ id: 'u1', exp: past }))).toBe(false);
  });
});

describe('URL handling', () => {
  beforeEach(() => {
    Object.keys(Cookies.get()).forEach(name => Cookies.remove(name));
  });

  it('stripTokenParam keeps other params and hash', () => {
    expect(stripTokenParam('https://x.com/p?a=1&zoommentToken=t&b=2#h')).toBe(
      'https://x.com/p?a=1&b=2#h'
    );
    expect(stripTokenParam('https://x.com/p?a=1')).toBe('https://x.com/p?a=1');
  });

  it('reads a valid URL token and removes it from the address bar', () => {
    const token = makeToken({ id: 'u1', exp: future, domain: 'localhost' });
    window.history.replaceState(null, '', `/page?a=1&zoommentToken=${token}#c`);
    expect(getToken()).toBe(token);
    expect(window.location.search).toBe('?a=1');
    expect(window.location.hash).toBe('#c');
    expect(getPageUrl()).not.toContain('zoommentToken');
    // still available from memory after the param is gone
    expect(getToken()).toBe(token);
  });

  it('ignores an invalid URL token but still strips it', async () => {
    // fresh module so the in-memory token from the previous test is gone
    const { vi } = await import('vitest');
    vi.resetModules();
    const mod = await import('../src/utils/getToken');
    window.history.replaceState(null, '', '/page?zoommentToken=garbage');
    expect(mod.getToken()).toBe('');
    expect(window.location.search).toBe('');
  });

  it('removes a malformed cookie token', async () => {
    const { vi } = await import('vitest');
    vi.resetModules();
    const mod = await import('../src/utils/getToken');
    window.history.replaceState(null, '', '/page');
    document.cookie = 'zoommentToken=not-a-jwt; path=/';
    expect(mod.getToken()).toBe('');
  });
});

describe('domain-scoped tokens', () => {
  beforeEach(async () => {
    Object.keys(Cookies.get()).forEach(name => Cookies.remove(name));
  });

  it('tokenMatchesHost: scoped tokens match only their domain; old tokens nowhere', async () => {
    const { tokenMatchesHost, isScopedToken } = await import('../src/utils/getToken');
    expect(tokenMatchesHost({ id: 'u' }, 'a.com')).toBe(false);
    expect(tokenMatchesHost({ id: 'u', domain: 'a.com' }, 'a.com')).toBe(true);
    expect(tokenMatchesHost({ id: 'u', domain: 'a.com' }, 'blog.a.com')).toBe(false);
    expect(tokenMatchesHost(null, 'a.com')).toBe(false);
    expect(isScopedToken({ id: 'u', domain: 'a.com' })).toBe(true);
    expect(isScopedToken({ id: 'u' })).toBe(false);
  });

  it('getToken ignores a token issued for another domain (guest)', async () => {
    const { vi } = await import('vitest');
    vi.resetModules();
    const mod = await import('../src/utils/getToken');
    window.history.replaceState(null, '', '/page');
    document.cookie = `zoommentToken=${makeToken({ id: 'u1', domain: 'other.example', exp: future })}; path=/`;
    expect(mod.getToken()).toBe('');
    document.cookie = `zoommentToken=${makeToken({ id: 'u1', domain: 'localhost', exp: future })}; path=/`;
    expect(mod.getToken()).not.toBe('');
  });

  it('signs out an old (unscoped) token from the cookie or the URL', async () => {
    const { vi } = await import('vitest');
    vi.resetModules();
    const mod = await import('../src/utils/getToken');
    window.history.replaceState(null, '', '/page');
    document.cookie = `zoommentToken=${makeToken({ id: 'old', exp: future })}; path=/`;
    expect(mod.getToken()).toBe('');
    window.history.replaceState(null, '', `/page?zoommentToken=${makeToken({ id: 'old', exp: future })}`);
    expect(mod.getToken()).toBe('');
    expect(window.location.search).toBe('');
  });

  it('saveToken replaces an in-memory magic-link token', async () => {
    const { vi } = await import('vitest');
    vi.resetModules();
    const mod = await import('../src/utils/getToken');
    const { saveToken } = await import('../src/utils/tokenManager');
    const previous = makeToken({ id: 'old', exp: future, domain: 'localhost' });
    window.history.replaceState(null, '', `/page?zoommentToken=${previous}`);
    expect(mod.getToken()).toBe(previous);
    const scoped = makeToken({ id: 'new', domain: 'localhost', exp: future });
    // jsdom refuses secure cookies on http; write it plainly after saveToken clears the memory token
    saveToken(scoped);
    document.cookie = `zoommentToken=${scoped}; path=/`;
    expect(mod.getToken()).toBe(scoped);
  });
});

describe('code sign-in token on http pages', () => {
  it('keeps working for the page view when the browser refuses the secure cookie', async () => {
    const { saveToken } = await import('../src/utils/tokenManager');
    const { clearToken, getToken } = await import('../src/utils/getToken');
    const token = makeToken({ id: 'u1', exp: future, domain: window.location.hostname });
    // What an http:// page sees: the secure cookie is never stored, so none can be read
    const cookie = vi.spyOn(document, 'cookie', 'get').mockReturnValue('');
    try {
      saveToken(token);
      expect(getToken()).toBe(token);
      clearToken();
      expect(getToken()).toBe('');
    } finally {
      cookie.mockRestore();
    }
  });
});
