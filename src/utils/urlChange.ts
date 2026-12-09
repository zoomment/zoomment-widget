// Notifies about client-side (SPA) navigation: popstate and
// pushState/replaceState calls. Patching of history methods is done once.
const EVENT = 'zoomment:locationchange';
const PATCHED_FLAG = '__zoommentHistoryPatched';

export const getPageId = () => `${window.location.hostname}${window.location.pathname}`;

const patchHistory = () => {
  const w = window as any;
  if (w[PATCHED_FLAG]) return;
  w[PATCHED_FLAG] = true;

  (['pushState', 'replaceState'] as const).forEach(method => {
    const original = window.history[method];
    if (typeof original !== 'function') return;
    window.history[method] = function (this: History, ...args: any[]) {
      const result = (original as any).apply(this, args);
      try {
        window.dispatchEvent(new Event(EVENT));
      } catch {
        // ignore
      }
      return result;
    } as any;
  });
};

/**
 * Calls `callback(pageId)` (debounced) when the page id (hostname + pathname)
 * changes. Returns an unsubscribe function.
 */
export const onPageChange = (callback: (pageId: string) => void, delay = 150) => {
  patchHistory();

  let lastPageId = getPageId();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const check = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      const pageId = getPageId();
      if (pageId !== lastPageId) {
        lastPageId = pageId;
        callback(pageId);
      }
    }, delay);
  };

  window.addEventListener('popstate', check);
  window.addEventListener(EVENT, check);

  return () => {
    if (timer) clearTimeout(timer);
    window.removeEventListener('popstate', check);
    window.removeEventListener(EVENT, check);
  };
};
