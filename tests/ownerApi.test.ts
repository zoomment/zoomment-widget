import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  listOwnerComments,
  deleteOwnerComment,
  listOwnerPages,
  connectSite,
  disconnectSite,
  deleteAccount,
  getOwnerSite,
  requestConfirmCode,
  rssUrl
} from '../src/admin/api';
import { requestLoginCode, verifyLoginCode, getMe } from '../src/utils/authApi';
import { ApiError, isReauthError } from '../src/utils/apiClient';
import { store } from '../src/store';
import { clearError } from '../src/store/slices/requestsSlice';
import { makeToken, future, clearCookies, jsonResponse } from './helpers';

type Call = { url: string; method: string; headers: Record<string, string>; body: any };
let calls: Call[];
let respond: (call: Call) => Response;

beforeEach(() => {
  clearCookies();
  window.history.replaceState(null, '', '/blog/post?x=1');
  document.cookie = `zoommentToken=${makeToken({ id: 'u1', email: 'a@b.co', domain: 'localhost', exp: future() })}; path=/`;
  store.dispatch(clearError());
  calls = [];
  respond = () => jsonResponse({});
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const call = {
        url,
        method: init.method || 'GET',
        headers: (init.headers || {}) as Record<string, string>,
        body: init.body ? JSON.parse(String(init.body)) : undefined
      };
      calls.push(call);
      return respond(call);
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('owner API client', () => {
  it('lists comments with page, search and paging; sends the token and decodes escaped text', async () => {
    respond = () =>
      jsonResponse({
        comments: [{ _id: '1', author: 'Tom &amp; Jerry', body: '&lt;b&gt;hi&lt;/b&gt;', email: 'e@x.io', pageUrl: 'https://x.io/a', pageId: 'x.io/a', createdAt: '2026-01-01' }],
        total: 41,
        limit: 50,
        skip: 50,
        hasMore: true
      });
    const page = await listOwnerComments({ pageId: 'x.io/a b', q: ' tom & ', skip: 50 });
    expect(calls[0]).toMatchObject({ url: '/owner/comments?pageId=x.io%2Fa%20b&q=tom%20%26&skip=50&limit=50', method: 'GET' });
    expect(calls[0].headers.token).toMatch(/^ey/);
    expect(page.comments[0]).toMatchObject({ author: 'Tom & Jerry', body: '<b>hi</b>' });
    expect(page).toMatchObject({ total: 41, hasMore: true });
    await listOwnerComments();
    expect(calls[1].url).toBe('/owner/comments?skip=0&limit=50');
  });

  it('lists pages with search and paging, and keeps only well-formed rows', async () => {
    respond = () =>
      jsonResponse({
        domain: 'x.io',
        pages: [
          { pageId: 'x.io/a', views: 4, comments: 2, lastCommentAt: '2026-01-02T00:00:00Z' },
          { pageId: 'x.io/b', views: 'x', comments: null, lastCommentAt: null },
          { bad: true }
        ],
        totals: { pages: 9, comments: 30, views: 120 },
        total: 2,
        limit: 50,
        skip: 0,
        hasMore: false
      });
    const list = await listOwnerPages({ q: 'blog', skip: 50 });
    expect(calls[0].url).toBe('/owner/pages?q=blog&skip=50&limit=50');
    expect(list.pages).toEqual([
      { pageId: 'x.io/a', views: 4, comments: 2, lastCommentAt: '2026-01-02T00:00:00Z' },
      { pageId: 'x.io/b', views: 0, comments: 0, lastCommentAt: null }
    ]);
    expect(list).toMatchObject({ domain: 'x.io', totals: { pages: 9, comments: 30, views: 120 }, total: 2, hasMore: false });
  });

  it('deletes a comment by id (encoded) without a body', async () => {
    await deleteOwnerComment('a/b');
    expect(calls[0]).toMatchObject({ url: '/owner/comments/a%2Fb', method: 'DELETE', body: undefined });
  });

  it('sends the confirmation code in the DELETE body', async () => {
    await disconnectSite('123456');
    await deleteAccount('654321');
    expect(calls[0]).toMatchObject({ url: '/owner/site', method: 'DELETE', body: { code: '123456' } });
    expect(calls[1]).toMatchObject({ url: '/users/me', method: 'DELETE', body: { code: '654321' } });
  });

  it('requests a confirm code for one action, with the token only', async () => {
    await requestConfirmCode('delete-site');
    await requestConfirmCode('delete-account');
    expect(calls[0]).toMatchObject({ url: '/auth/code', method: 'POST' });
    expect(calls[0].body.purpose).toBe('delete-site');
    expect(calls[0].body.email).toBeUndefined();
    expect(calls[1].body.purpose).toBe('delete-account');
  });

  it('connects with an optional url', async () => {
    respond = () => jsonResponse({ connected: true, site: { _id: 's', domain: 'localhost', createdAt: '' }, metaTag: '<meta>' });
    const res = await connectSite('https://localhost/');
    await connectSite();
    expect(calls[0]).toMatchObject({ url: '/owner/site/connect', method: 'POST' });
    expect(calls[0].body.url).toBe('https://localhost/');
    expect(calls[1].body.url).toBeUndefined();
    expect(res.connected).toBe(true);
  });

  it('maps legacy-token 403 to a re-auth ApiError without a global notification', async () => {
    respond = () => jsonResponse({ message: 'Please sign in again' }, 403);
    const error = await getOwnerSite().catch(e => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(403);
    expect(isReauthError(error)).toBe(true);
    expect(store.getState().requests.error).toBeNull();
  });

  it('other errors keep the server message; plain 403 is not re-auth', async () => {
    respond = () => jsonResponse({ message: 'Forbidden' }, 403);
    const error = await listOwnerPages().catch(e => e);
    expect(error.message).toBe('Forbidden');
    expect(isReauthError(error)).toBe(false);
  });

  it('network failures become ApiError status 0', async () => {
    respond = () => {
      throw new TypeError('Failed to fetch');
    };
    const error = await getMe().catch(e => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
  });

  it('the RSS link points at the API feed', () => {
    expect(rssUrl('example.com')).toMatch(/\/rss\/example\.com$/);
    expect(() => new URL(rssUrl('example.com'))).not.toThrow();
  });
});

describe('sign-in API', () => {
  it('sends email + pageUrl (without the token param) for code and verify', async () => {
    window.history.replaceState(null, '', '/blog/post?x=1');
    await requestLoginCode(' me@x.io ');
    respond = () => jsonResponse({ token: 't', user: { id: 'u' }, isOwner: false });
    await verifyLoginCode('me@x.io', '123456');
    expect(calls[0].body).toMatchObject({ email: 'me@x.io', purpose: 'login', pageUrl: 'http://localhost:3000/blog/post?x=1' });
    expect(calls[1]).toMatchObject({ url: '/auth/verify', method: 'POST' });
    expect(calls[1].body).toMatchObject({ email: 'me@x.io', code: '123456' });
    expect(calls[1].body.pageUrl).not.toContain('zoommentToken');
  });
});
