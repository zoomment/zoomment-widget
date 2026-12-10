import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from '../src/store';
import LanguageProvider from '../src/providers/Language';
import ThemeProvider from '../src/providers/Theme';
import App from '../src/App';
import { lockScroll } from '../src/utils/scrollLock';
import { closeOwnerPanel, loggedOut, signedIn } from '../src/store/slices/authSlice';
import { makeToken, future, clearCookies, jsonResponse } from './helpers';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

type Call = { url: URL; method: string };
let calls: Call[];
let host: HTMLDivElement;
let root: Root;

const now = Date.now();
const iso = (minutesAgo: number) => new Date(now - minutesAgo * 60000).toISOString();
const pages = Array.from({ length: 60 }, (_, i) => ({
  pageId: `localhost/post-${i}`,
  views: 100 - i,
  comments: i === 0 ? 3 : 1,
  lastCommentAt: iso(i + 1)
}));
const commentsOf = (pageId: string | null, q: string, skip: number) => {
  const all = Array.from({ length: 70 }, (_, i) => ({
    _id: `c${i}`,
    author: i % 2 ? 'Ana' : 'Chen',
    email: 'a@x.io',
    body: `Comment ${i}`,
    pageId: pageId || `localhost/post-${i % 3}`,
    pageUrl: `https://${pageId || `localhost/post-${i % 3}`}`,
    createdAt: iso(i + 1)
  })).filter(c => !q || c.body.includes(q));
  return {
    comments: all.slice(skip, skip + 50),
    total: all.length,
    limit: 50,
    skip,
    hasMore: skip + 50 < all.length
  };
};

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const flush = () => act(async () => sleep(0));
const waitFor = async <T>(fn: () => T, ms = 3000): Promise<NonNullable<T>> => {
  const end = Date.now() + ms;
  for (;;) {
    const value = fn();
    if (value) return value as NonNullable<T>;
    if (Date.now() > end) throw new Error('waitFor timed out');
    await act(async () => sleep(20));
  }
};
const $ = <T extends Element = HTMLElement>(sel: string) =>
  document.querySelector<T>(sel);
const $$ = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const click = (el: Element | null) => act(async () => (el as HTMLElement).click());
const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
  act(async () => {
    el.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })
    );
  });
const type = (el: HTMLInputElement, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      el,
      value
    );
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const ownerCalls = (path: string) =>
  calls.filter(c => c.url.pathname === path && c.method === 'GET');
const button = (text: string) => $$('button').find(b => b.textContent === text)!;

const openDashboard = async () => {
  const element = document.createElement('div');
  element.setAttribute('data-emotions', '❤️');
  await act(async () =>
    root.render(
      React.createElement(Provider, {
        store,
        children: React.createElement(ThemeProvider, {
          theme: 'light',
          children: React.createElement(LanguageProvider, {
            language: 'en',
            children: React.createElement(App, { commentsElement: element })
          })
        })
      } as any)
    )
  );
  await flush();
  await click($('#zoomment-owner-toggle'));
  await waitFor(() => $('[data-page-key="page:localhost/post-0"]'));
  return $('[role=dialog]')!;
};

beforeEach(() => {
  clearCookies();
  window.localStorage.clear();
  store.dispatch(loggedOut());
  store.dispatch(closeOwnerPanel());
  const token = makeToken({
    id: 'u1',
    email: 'me@x.io',
    name: 'Me',
    domain: 'localhost',
    exp: future()
  });
  document.cookie = `zoommentToken=${token}; path=/`;
  store.dispatch(
    signedIn({ token, user: { id: 'u1', email: 'me@x.io', name: 'Me' }, isOwner: true })
  );
  calls = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (raw: string, init: RequestInit = {}) => {
      const url = new URL(raw, 'http://api');
      const method = init.method || 'GET';
      calls.push({ url, method });
      const p = url.searchParams;
      if (url.pathname === '/owner/site')
        return jsonResponse({
          connected: true,
          site: { _id: 's', domain: 'localhost', createdAt: '' },
          metaTag: ''
        });
      if (url.pathname === '/owner/pages') {
        const q = p.get('q') || '';
        const skip = Number(p.get('skip')) || 0;
        const match = pages.filter(pg => pg.pageId.includes(q));
        return jsonResponse({
          domain: 'localhost',
          pages: match.slice(skip, skip + 50),
          totals: { pages: 60, comments: 62, views: 4230 },
          total: match.length,
          limit: 50,
          skip,
          hasMore: skip + 50 < match.length
        });
      }
      if (url.pathname === '/owner/comments' && method === 'GET')
        return jsonResponse(
          commentsOf(p.get('pageId'), p.get('q') || '', Number(p.get('skip')) || 0)
        );
      if (url.pathname.startsWith('/owner/comments/'))
        return jsonResponse({ _id: url.pathname.split('/').pop() });
      if (url.pathname === '/comments')
        return jsonResponse({
          comments: [],
          total: 0,
          limit: 5,
          skip: 0,
          hasMore: false
        });
      if (url.pathname.startsWith('/reactions'))
        return jsonResponse({ aggregation: [], userReaction: { reaction: '' } });
      return jsonResponse({});
    })
  );
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (window as any).matchMedia;
});

describe('dashboard dialog', () => {
  it('opens as a modal over the page, traps Tab and returns focus on Esc', async () => {
    const dialog = await openDashboard();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(
      document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent
    ).toBe('Dashboard');
    // Portalled outside the widget; the conversation stays rendered
    expect(host.contains(dialog)).toBe(false);
    expect(host.querySelector('textarea')!.closest('[hidden]')).toBeNull();
    expect(document.activeElement).toBe($('#zoomment-owner-page-search'));
    expect(dialog.textContent).toContain('60 pages · 62 comments · 4230 views');

    // Tab wraps from the last control to the first, Shift+Tab the other way
    const items = $$(
      '[role=dialog] button, [role=dialog] input, [role=dialog] a[href]'
    ).filter(el => !el.closest('[hidden]'));
    await act(async () => items[items.length - 1].focus());
    await key(document.activeElement!, 'Tab');
    expect(document.activeElement).toBe(items[0]);
    await key(document.activeElement!, 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(items[items.length - 1]);

    await key(document.activeElement!, 'Escape');
    await flush();
    expect($('[role=dialog]')).toBeNull();
    expect(document.activeElement?.id).toBe('zoomment-owner-toggle');
  });

  it('closes from the backdrop and from Close; host scroll styles come back exactly', async () => {
    document.body.style.overflow = 'scroll';
    document.documentElement.style.overflow = '';
    await openDashboard();
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.documentElement.style.overflow).toBe('hidden');
    const backdrop = $('[data-zoomment-dialog]')!;
    await act(async () => {
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    await flush();
    expect($('[role=dialog]')).toBeNull();
    expect(document.body.style.overflow).toBe('scroll');
    expect(document.documentElement.style.overflow).toBe('');

    await click($('#zoomment-owner-toggle'));
    await waitFor(() => $('[aria-label="Close"]'));
    await click($('[role=dialog] [aria-label="Close"]'));
    await flush();
    expect($('[role=dialog]')).toBeNull();
    document.body.style.overflow = '';
  });

  it('lockScroll restores whatever inline styles the host had', () => {
    document.body.style.paddingRight = '3px';
    document.body.style.overflow = 'auto';
    const unlock = lockScroll();
    expect(document.body.style.overflow).toBe('hidden');
    unlock();
    expect(document.body.style.paddingRight).toBe('3px');
    expect(document.body.style.overflow).toBe('auto');
    document.body.style.cssText = '';
  });

  it('shows all comments first; choosing a page asks for its comments', async () => {
    await openDashboard();
    expect(ownerCalls('/owner/comments')[0].url.searchParams.get('pageId')).toBeNull();
    expect($('[data-page-key="all"]')!.getAttribute('aria-current')).toBe('true');
    await click($('[data-page-key="page:localhost/post-1"]'));
    await waitFor(() => $('[role=dialog] h3')?.textContent === '/post-1');
    const last = ownerCalls('/owner/comments').pop()!;
    expect(last.url.searchParams.get('pageId')).toBe('localhost/post-1');
    expect(
      $('[data-page-key="page:localhost/post-1"]')!.getAttribute('aria-current')
    ).toBe('true');
    expect(
      $('[role=dialog] a[href="https://localhost/post-1"]')!.getAttribute('rel')
    ).toBe('noopener noreferrer');
  });

  it('debounces both searches and sends q', async () => {
    await openDashboard();
    const pagesBefore = ownerCalls('/owner/pages').length;
    await type($<HTMLInputElement>('#zoomment-owner-page-search')!, 'post-5');
    await type($<HTMLInputElement>('#zoomment-owner-page-search')!, 'post-59');
    expect(ownerCalls('/owner/pages')).toHaveLength(pagesBefore);
    await waitFor(() => ownerCalls('/owner/pages').length > pagesBefore);
    await flush();
    expect(ownerCalls('/owner/pages')).toHaveLength(pagesBefore + 1);
    expect(ownerCalls('/owner/pages').pop()!.url.searchParams.get('q')).toBe('post-59');
    await waitFor(() => $('[data-page-key="page:localhost/post-59"]'));

    const commentSearch = $<HTMLInputElement>(
      '[role=dialog] input[aria-label="Search comments"]'
    )!;
    await type(commentSearch, 'nothing like this');
    await waitFor(() => $('[role=dialog]')!.textContent!.includes('No comments match'));
    expect(ownerCalls('/owner/comments').pop()!.url.searchParams.get('q')).toBe(
      'nothing like this'
    );
  });

  it('load more appends pages and comments', async () => {
    await openDashboard();
    expect($$('[data-page-key^="page:"]')).toHaveLength(50);
    await click(button('Load more pages'));
    await waitFor(() => $$('[data-page-key^="page:"]').length === 60);
    expect(ownerCalls('/owner/pages').pop()!.url.searchParams.get('skip')).toBe('50');

    expect($$('[role=dialog] li time')).toHaveLength(50);
    await click(button('Load more comments'));
    await waitFor(() => $$('[role=dialog] li time').length === 70);
    expect(ownerCalls('/owner/comments').pop()!.url.searchParams.get('skip')).toBe('50');
  });

  it('delete waits 5s with Undo, updates counts in place, and close sends what is pending', async () => {
    await openDashboard();
    const deletes = () =>
      calls.filter(c => c.method === 'DELETE').map(c => c.url.pathname);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const remove = () =>
      $$('[role=dialog] li button').filter(b => b.textContent === 'Delete');

    await click(remove()[0]);
    expect(button('Undo')).toBeTruthy();
    expect($('[role=dialog]')!.textContent).toContain('60 pages · 61 comments');
    await click(button('Undo'));
    expect($('[role=dialog]')!.textContent).toContain('62 comments');
    await act(async () => {
      vi.advanceTimersByTime(6000);
    });
    expect(deletes()).toEqual([]);

    await click(remove()[0]);
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    await flush();
    expect(deletes()).toEqual(['/owner/comments/c0']);

    await click(remove()[0]);
    await key($('[role=dialog]')!, 'Escape');
    await flush();
    expect(deletes()).toEqual(['/owner/comments/c0', '/owner/comments/c1']);
  });

  it('Esc clears a filled search before it closes the dialog', async () => {
    await openDashboard();
    const search = $<HTMLInputElement>('#zoomment-owner-page-search')!;
    await type(search, 'post-5');
    await key(search, 'Escape');
    expect(search.value).toBe('');
    expect($('[role=dialog]')).not.toBeNull();
    await key(search, 'Escape');
    expect($('[role=dialog]')).toBeNull();
  });

  it('a search inside a page counts matches and can be repeated across the site', async () => {
    await openDashboard();
    await click($('[data-page-key="page:localhost/post-1"]'));
    await waitFor(() => $('[role=dialog] h3')?.textContent === '/post-1');
    const search = () =>
      $<HTMLInputElement>('[role=dialog] input[aria-label="Search comments"]')!;
    await type(search(), 'Comment 1');
    await waitFor(() => $('[role=dialog]')!.textContent!.includes('11 matches'));
    await type(search(), 'zzz');
    await click(await waitFor(() => button('Search all comments for \u201czzz\u201d')));
    await waitFor(() => $('[role=dialog] h3')?.textContent === 'All comments');
    const last = ownerCalls('/owner/comments').pop()!.url.searchParams;
    expect(last.get('pageId')).toBeNull();
    expect(last.get('q')).toBe('zzz');
    expect(search().value).toBe('zzz');
    expect($('[data-page-key="all"]')!.getAttribute('aria-current')).toBe('true');
  });

  it('deleted comments shrink to one line and lose their page link', async () => {
    await openDashboard();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const first = $$('[role=dialog] li button').find(b => b.textContent === 'Delete')!;
    const item = first.closest('li')!;
    expect(item.querySelector('a')).not.toBeNull();
    await click(first);
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    await flush();
    expect(item.textContent).toContain('Deleted');
    expect(item.querySelector('a')).toBeNull();
  });

  it('phones: one pane at a time, with Back and focus moving between them', async () => {
    (window as any).matchMedia = (query: string) => ({
      matches: query === '(max-width: 640px)',
      addEventListener() {},
      removeEventListener() {}
    });
    await openDashboard();
    const commentsPane = $('[role=dialog] h3')!.closest('section')!;
    expect(commentsPane.hidden).toBe(true);
    await click($('[data-page-key="page:localhost/post-2"]'));
    await waitFor(() => $('[role=dialog] h3')?.textContent === '/post-2');
    const listPane = $('#zoomment-owner-page-search')!.closest('section')!;
    expect(listPane.hidden).toBe(true);
    expect(document.activeElement).toBe($('[role=dialog] h3'));
    await type(
      $<HTMLInputElement>('[role=dialog] input[aria-label="Search comments"]')!,
      'zzz'
    );
    await click(button('Pages'));
    expect(listPane.hidden).toBe(false);
    expect(document.activeElement).toBe($('[data-page-key="page:localhost/post-2"]'));
    // Opening the page again starts without the old search
    await click($('[data-page-key="page:localhost/post-2"]'));
    await waitFor(() => !$('[role=dialog] h3')!.closest('section')!.hidden);
    expect(
      $<HTMLInputElement>('[role=dialog] input[aria-label="Search comments"]')!.value
    ).toBe('');
  });
});
