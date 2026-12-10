import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createDeleteQueue,
  isNewSince,
  pagePath,
  readSeen,
  relativeTime,
  SEEN_KEY_PREFIX,
  removedSince,
  pageIsNew,
  UNDO_MS,
  withReplies,
  writeSeen
} from '../src/admin/model';
import type { OwnerComment } from '../src/admin/api';

const comment = (id: string, pageId: string, createdAt: string, extra: Partial<OwnerComment> = {}): OwnerComment => ({
  _id: id,
  author: 'A',
  email: 'a@x.io',
  body: 'hi',
  pageId,
  pageUrl: `https://${pageId}`,
  createdAt,
  ...extra
});

describe('undo window for deletions', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('commits only after the undo window ends', () => {
    const commit = vi.fn();
    const queue = createDeleteQueue(commit);
    queue.schedule('c1');
    expect(queue.isPending('c1')).toBe(true);
    vi.advanceTimersByTime(UNDO_MS - 1);
    expect(commit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(commit).toHaveBeenCalledWith('c1');
    expect(queue.isPending('c1')).toBe(false);
  });

  it('undo inside the window cancels the request', () => {
    const commit = vi.fn();
    const queue = createDeleteQueue(commit);
    queue.schedule('c1');
    vi.advanceTimersByTime(3000);
    expect(queue.undo('c1')).toBe(true);
    vi.advanceTimersByTime(UNDO_MS * 2);
    expect(commit).not.toHaveBeenCalled();
    expect(queue.undo('c1')).toBe(false);
  });

  it('scheduling twice keeps a single timer', () => {
    const commit = vi.fn();
    const queue = createDeleteQueue(commit);
    queue.schedule('c1');
    vi.advanceTimersByTime(4000);
    queue.schedule('c1');
    vi.advanceTimersByTime(1000);
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('flush (panel closing) sends every pending deletion at once and no more later', () => {
    const commit = vi.fn();
    const queue = createDeleteQueue(commit);
    queue.schedule('a');
    queue.schedule('b');
    queue.schedule('c');
    queue.undo('b');
    queue.flush();
    expect(commit.mock.calls.map(c => c[0])).toEqual(['a', 'c']);
    vi.advanceTimersByTime(UNDO_MS * 2);
    expect(commit).toHaveBeenCalledTimes(2);
  });
});

describe('"new since last check" storage', () => {
  beforeEach(() => window.localStorage.clear());

  it('stores the check time per domain under a namespaced key', () => {
    expect(readSeen('example.com')).toBeNull();
    writeSeen('example.com', 1700000000123.7);
    expect(window.localStorage.getItem(`${SEEN_KEY_PREFIX}example.com`)).toBe('1700000000123');
    expect(readSeen('example.com')).toBe(1700000000123);
    expect(readSeen('other.com')).toBeNull();
  });

  it('ignores garbage values', () => {
    window.localStorage.setItem(`${SEEN_KEY_PREFIX}example.com`, 'nope');
    expect(readSeen('example.com')).toBeNull();
  });

  it('marks nothing new before the first check, and later comments after it', () => {
    expect(isNewSince('2026-01-02T00:00:00Z', null)).toBe(false);
    const seen = Date.parse('2026-01-01T00:00:00Z');
    expect(isNewSince('2026-01-02T00:00:00Z', seen)).toBe(true);
    expect(isNewSince('2025-12-31T00:00:00Z', seen)).toBe(false);
  });
});

describe('page rows and counts', () => {
  it('a page is new when its latest comment came after the last check', () => {
    const seen = Date.parse('2026-02-01T00:00:00Z');
    expect(pageIsNew('2026-02-02T00:00:00Z', seen)).toBe(true);
    expect(pageIsNew('2026-01-02T00:00:00Z', seen)).toBe(false);
    expect(pageIsNew(null, seen)).toBe(false);
    expect(pageIsNew('2026-02-02T00:00:00Z', null)).toBe(false);
  });

  it('subtracts pending and newly committed deletions, per page or for the site', () => {
    const fetchedAt = 1000;
    const removals = {
      a: { pageId: 'x.io/a', count: 2, committedAt: null },
      b: { pageId: 'x.io/b', count: 1, committedAt: 2000 },
      // The server had already applied this one when the counts were loaded
      c: { pageId: 'x.io/a', count: 1, committedAt: 500 }
    };
    expect(removedSince(removals, fetchedAt)).toBe(3);
    expect(removedSince(removals, fetchedAt, 'x.io/a')).toBe(2);
    expect(removedSince(removals, fetchedAt, 'x.io/b')).toBe(1);
    expect(removedSince(removals, 3000)).toBe(2);
  });

  it('deleting a comment hides its loaded replies too', () => {
    const list = [comment('1', 'x.io/a', '2026-01-01'), comment('2', 'x.io/a', '2026-01-02', { parentId: '1' })];
    expect([...withReplies(['1'], list)].sort()).toEqual(['1', '2']);
  });

  it('shows paths without the domain', () => {
    expect(pagePath('x.io/blog/a', 'x.io')).toBe('/blog/a');
    expect(pagePath('x.io', 'x.io')).toBe('/');
    expect(pagePath('y.io/a', 'x.io')).toBe('y.io/a');
  });
});

describe('relative time', () => {
  it('formats in the widget language', () => {
    const now = Date.parse('2026-01-01T12:00:00Z');
    expect(relativeTime('2026-01-01T09:00:00Z', 'en', now)).toBe('3 hours ago');
    expect(relativeTime('2026-01-01T11:59:50Z', 'en', now)).toBe('now');
    expect(relativeTime('bad', 'en', now)).toBe('');
    expect(relativeTime('2025-12-31T12:00:00Z', 'hyw', now)).not.toBe('');
  });
});
