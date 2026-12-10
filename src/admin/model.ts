import type { OwnerComment } from './api';

// Pure helpers behind the owner dashboard (kept free of React for tests).

/** localStorage key prefix: last time the owner closed the panel, per domain. */
export const SEEN_KEY_PREFIX = 'zoomment-owner-seen:';

export const readSeen = (domain: string): number | null => {
  try {
    const raw = window.localStorage.getItem(SEEN_KEY_PREFIX + domain);
    const value = Number(raw);
    return raw && Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
};

export const writeSeen = (domain: string, at: number) => {
  try {
    window.localStorage.setItem(SEEN_KEY_PREFIX + domain, String(Math.floor(at)));
  } catch {
    // Storage unavailable (private mode, blocked): markers just stay off
  }
};

/** No stored check yet means nothing is marked new. */
export const isNewSince = (createdAt: string, seenAt: number | null) =>
  seenAt !== null && Date.parse(createdAt) > seenAt;

/** "example.com/blog/post" -> "/blog/post" on example.com */
export const pagePath = (pageId: string, domain: string) =>
  domain && pageId.startsWith(domain) ? pageId.slice(domain.length) || '/' : pageId;

/** A page counts as new when its latest comment came after the last check. */
export const pageIsNew = (lastCommentAt: string | null, seenAt: number | null) =>
  !!lastCommentAt && isNewSince(lastCommentAt, seenAt);

/**
 * Comments hidden by deletions, for adjusting counts in place. `fetchedAt` is when the
 * counts were loaded: deletions the server already applied before that are not subtracted
 * again.
 */
export type Removal = { pageId: string; count: number; committedAt: number | null };

export const removedSince = (
  removals: Record<string, Removal>,
  fetchedAt: number,
  pageId?: string | null
) =>
  Object.values(removals).reduce(
    (sum, r) =>
      (pageId && r.pageId !== pageId) ||
      (r.committedAt !== null && r.committedAt <= fetchedAt)
        ? sum
        : sum + r.count,
    0
  );

/** Ids hidden from counts: the given ids plus loaded replies of them (deleted together). */
export const withReplies = (ids: Iterable<string>, comments: OwnerComment[]) => {
  const result = new Set(ids);
  comments.forEach(c => {
    if (c.parentId && result.has(c.parentId)) result.add(c._id);
  });
  return result;
};

export const UNDO_MS = 5000;

export type DeleteQueue = {
  /** Starts the undo window; `commit(id)` runs when it ends */
  schedule: (id: string) => void;
  /** true if the deletion was still pending and is now cancelled */
  undo: (id: string) => boolean;
  /** Commits every pending deletion now (panel closing) */
  flush: () => void;
  isPending: (id: string) => boolean;
};

export const createDeleteQueue = (
  commit: (id: string) => void,
  delay = UNDO_MS
): DeleteQueue => {
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  return {
    schedule(id) {
      if (timers.has(id)) return;
      timers.set(
        id,
        setTimeout(() => {
          timers.delete(id);
          commit(id);
        }, delay)
      );
    },
    undo(id) {
      const timer = timers.get(id);
      if (timer === undefined) return false;
      clearTimeout(timer);
      timers.delete(id);
      return true;
    },
    flush() {
      const ids = Array.from(timers.keys());
      timers.forEach(timer => clearTimeout(timer));
      timers.clear();
      ids.forEach(commit);
    },
    isPending: id => timers.has(id)
  };
};

export { relativeTime } from '../utils/time';
