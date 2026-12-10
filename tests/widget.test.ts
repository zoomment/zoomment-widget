import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createHash } from 'crypto';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from '../src/store';
import LanguageProvider from '../src/providers/Language';
import ThemeProvider from '../src/providers/Theme';
import App from '../src/App';
import Editor from '../src/components/Editor';
import { commentPayload, missingGuestField } from '../src/components/Editor/payload';
import { gravatarHash, gravatarUrl, avatarForEmail } from '../src/utils/gravatar';
import { editGuest, loggedOut, closeSignIn, signedIn, closeOwnerPanel } from '../src/store/slices/authSlice';
import { cacheGet, CACHE_KEYS } from '../src/utils/storage';
import { makeToken, future, clearCookies, jsonResponse } from './helpers';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('avatar hash', () => {
  it('is the SHA-256 of the trimmed, lowercased email', async () => {
    const expected = createHash('sha256').update('ann@example.com').digest('hex');
    expect(await gravatarHash('  Ann@Example.COM ')).toBe(expected);
    expect(await avatarForEmail('Ann@Example.com', 'retro')).toBe(
      `https://www.gravatar.com/avatar/${expected}?d=retro&s=64`
    );
  });

  it('uses the placeholder for invalid emails and without a hash', async () => {
    expect(await avatarForEmail('nope', null)).toBe(gravatarUrl(null, 'monsterid'));
    expect(gravatarUrl(null, null)).toMatch(/avatar\/0{64}\?d=monsterid&s=64$/);
  });
});

describe('comment payload', () => {
  const base = { body: 'hi', pageUrl: 'http://localhost/p', parentId: undefined };

  it('guests post the shared identity in the existing shape', () => {
    expect(commentPayload(base, { token: '', user: null, guestName: 'Ann', guestEmail: 'a@b.co' })).toEqual({
      ...base,
      email: 'a@b.co',
      author: 'Ann',
      owner: { name: 'Ann', email: 'a@b.co' }
    });
  });

  it('signed-in posts only send the session identity', () => {
    const payload = commentPayload(base, {
      token: 't',
      user: { email: 'me@x.io', name: 'Me' },
      guestName: 'Stale',
      guestEmail: 'stale@x.io'
    });
    expect(payload).toEqual({ ...base, email: 'me@x.io', author: 'Me' });
  });

  it('reports the missing guest field', () => {
    expect(missingGuestField(' ', 'a@b.co')).toBe('name');
    expect(missingGuestField('Ann', '')).toBe('email');
    expect(missingGuestField('Ann', 'a@b')).toBe('email');
    expect(missingGuestField('Ann', 'a@b.co')).toBeNull();
  });
});

// ---------- rendered widget ----------

let host: HTMLDivElement;
let root: Root;
let posted: any[];

const flush = () => act(async () => {
  await new Promise(r => setTimeout(r, 0));
});
const wrap = (node: React.ReactElement) =>
  React.createElement(Provider, {
    store,
    children: React.createElement(ThemeProvider, {
      theme: 'light',
      children: React.createElement(LanguageProvider, { language: 'en', children: node })
    })
  } as any);
const render = async (node: React.ReactElement) => {
  await act(async () => root.render(wrap(node)));
  await flush();
};
const renderApp = async (attrs: Record<string, string> = {}) => {
  const element = document.createElement('div');
  element.id = 'zoomment';
  Object.entries({ 'data-emotions': '❤️,😀,💡', 'data-visitors': 'true', ...attrs }).forEach(([k, v]) =>
    element.setAttribute(k, v)
  );
  await render(React.createElement(App, { commentsElement: element }));
  await flush();
};
const $ = <T extends Element = HTMLElement>(sel: string) => host.querySelector<T>(sel as any) as T | null;
const emails = () => Array.from(host.querySelectorAll<HTMLInputElement>('input[type=email]'));
const click = (el: Element | null) => act(async () => (el as HTMLElement).click());
const key = (el: Element, k: string) =>
  act(async () => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  });
const type = (el: HTMLInputElement | HTMLTextAreaElement, value: string) =>
  act(async () => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const focus = (el: HTMLElement) => act(async () => el.focus());
const byText = (text: string) => Array.from(host.querySelectorAll('button')).find(b => b.textContent === text)!;

beforeEach(() => {
  clearCookies();
  store.dispatch(loggedOut());
  store.dispatch(closeSignIn());
  store.dispatch(closeOwnerPanel());
  posted = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      if ((init.method || 'GET') === 'POST' && url.startsWith('/comments')) {
        const body = JSON.parse(String(init.body));
        posted.push(body);
        return jsonResponse({ ...body, _id: 'new', createdAt: new Date().toISOString() });
      }
      if (url.startsWith('/comments')) {
        return jsonResponse({
          comments: [
            { _id: 'c1', author: 'Ana', body: 'First', createdAt: new Date().toISOString(), gravatar: 'x', replies: [] },
            { _id: 'c2', author: 'Chen', body: 'Second', createdAt: new Date().toISOString(), gravatar: 'y', replies: [] }
          ],
          total: 2,
          limit: 5,
          skip: 0,
          hasMore: false
        });
      }
      if (url.startsWith('/visitors')) return jsonResponse({ count: 612 });
      if (url.startsWith('/reactions'))
        return jsonResponse({ aggregation: [{ _id: '❤️', count: 12 }], userReaction: { reaction: '' } });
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
  vi.unstubAllGlobals();
});

describe('top bar', () => {
  it('shows the count, views and sort; sort reloads the list', async () => {
    await renderApp();
    const bar = host.textContent!;
    expect(bar).toContain('2 Comments');
    expect(bar).toContain('612 views');
    const select = $<HTMLSelectElement>('select')!;
    expect(select.value).toBe('desc');
    await act(async () => {
      select.value = 'asc';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const calls = (fetch as any).mock.calls.map((c: any[]) => c[0]).filter((u: string) => u.startsWith('/comments'));
    expect(calls[calls.length - 1]).toContain('sort=asc');
  });

  it('hides views with data-visitors=false; the old list header is gone', async () => {
    await renderApp({ 'data-visitors': 'false' });
    expect(host.textContent).not.toContain('views');
    expect(host.textContent).not.toContain('Newest Oldest');
  });

  it('signed in: the account menu holds the email and Log out; Esc closes it', async () => {
    const token = makeToken({ id: 'u1', email: 'me@x.io', name: 'Me', domain: 'localhost', exp: future() });
    store.dispatch(signedIn({ token, user: { id: 'u1', email: 'me@x.io', name: 'Me' }, isOwner: false }));
    await renderApp();
    const button = $<HTMLButtonElement>('#zoomment-account-button')!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    await click(button);
    const menu = $('[role=menu]')!;
    expect(menu.textContent).toContain('me@x.io');
    expect(document.activeElement?.getAttribute('role')).toBe('menuitem');
    // Unclaimed site: connecting lives in the menu too
    expect(Array.from(menu.querySelectorAll('[role=menuitem]')).map(i => i.textContent)).toEqual([
      'Connect this site',
      'Log out'
    ]);
    expect(document.activeElement?.textContent).toBe('Connect this site');
    await key(menu, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Log out');
    await key(menu, 'Escape');
    expect($('[role=menu]')).toBeNull();
    expect(document.activeElement).toBe(button);
    // The name is shown only in the bar: the composer has no identity inputs
    expect(host.querySelectorAll('input')).toHaveLength(0);
  });
});

describe('reactions', () => {
  it('opens the widget, before the bar, with every configured emotion as a chip', async () => {
    await renderApp({ 'data-emotions': '❤️,😀,💡,😀, 💡' });
    const group = $('[role=group][aria-label=Reactions]')!;
    const chips = Array.from(group.querySelectorAll('button'));
    // De-duplicated, zero counts included (emoji only)
    expect(chips.map(c => c.textContent)).toEqual(['❤️12', '😀0', '💡0']);
    expect(chips.map(c => c.getAttribute('aria-label'))).toEqual(['❤️ 12', '😀 0', '💡 0']);
    expect(group.querySelector('[data-pick], [aria-expanded]')).toBeNull();
    const bar = $('select')!;
    expect(group.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('composer identity', () => {
  it('reveals Name/Email when a guest starts writing; values are shared and cached', async () => {
    await render(React.createElement(Editor));
    expect(emails()).toHaveLength(0);
    await focus($<HTMLTextAreaElement>('textarea')!);
    expect(emails()).toHaveLength(1);
    await type($<HTMLInputElement>('input[name=name]')!, 'Ann');
    await type(emails()[0], 'ann@example.com');
    expect(store.getState().auth).toMatchObject({ guestName: 'Ann', guestEmail: 'ann@example.com' });
    expect(cacheGet(CACHE_KEYS.NAME)).toBe('Ann');
    expect(cacheGet(CACHE_KEYS.EMAIL)).toBe('ann@example.com');
  });

  it('a guest posting without a name gets an inline error and the field focused', async () => {
    store.dispatch(editGuest({ name: '', email: '' }) as any);
    await render(React.createElement(Editor));
    await type($<HTMLTextAreaElement>('textarea')!, 'Hello');
    await act(async () => $<HTMLFormElement>('form')!.requestSubmit());
    await flush();
    expect($('[role=alert]')?.textContent).toBe('Enter your name and email to post.');
    expect(document.activeElement).toBe($('input[name=name]'));
    expect(posted).toHaveLength(0);
  });

  it('posts with the shared guest identity in the existing payload shape', async () => {
    store.dispatch(editGuest({ name: 'Ann', email: 'ann@example.com' }) as any);
    await render(React.createElement(Editor));
    await type($<HTMLTextAreaElement>('textarea')!, 'Hello');
    await act(async () => $<HTMLFormElement>('form')!.requestSubmit());
    await flush();
    expect(posted[0]).toMatchObject({ body: 'Hello', author: 'Ann', email: 'ann@example.com', owner: { name: 'Ann', email: 'ann@example.com' } });
  });

  it('the bar\'s Sign in reuses the same email field and never shows two', async () => {
    store.dispatch(editGuest({ name: 'Ann', email: 'ann@example.com' }) as any);
    await renderApp();
    await focus($<HTMLTextAreaElement>('textarea')!);
    const before = emails()[0];
    await click($('#zoomment-signin-toggle'));
    await flush();
    expect(emails()).toHaveLength(1);
    expect(emails()[0]).toBe(before);
    expect(emails()[0].value).toBe('ann@example.com');
    expect(document.activeElement).toBe(before);
    expect($('input[name=name]')).toBeNull();
    expect(host.textContent).toContain('6-digit code');
    await click(byText('Cancel'));
    expect(emails()).toEqual([before]);
    expect($('input[name=name]')).not.toBeNull();
  });

  it('signed in: composer is avatar, text box and Post only', async () => {
    const token = makeToken({ id: 'u1', email: 'me@x.io', name: 'Me', domain: 'localhost', exp: future() });
    store.dispatch(signedIn({ token, user: { id: 'u1', email: 'me@x.io', name: 'Me' }, isOwner: false }));
    await render(React.createElement(Editor));
    await focus($<HTMLTextAreaElement>('textarea')!);
    expect(host.querySelectorAll('input')).toHaveLength(0);
    expect(Array.from(host.querySelectorAll('button')).map(b => b.textContent)).toEqual(['Post']);
  });
});
