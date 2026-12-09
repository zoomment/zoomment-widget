import lscache from 'lscache';

export const CACHE_KEYS = {
  NAME: 'name',
  EMAIL: 'email'
} as const;

// Namespace widget keys so they don't collide with the host page's lscache usage.
// Old un-namespaced values are copied over once (not deleted, as they may belong to the host).
const legacy: Record<string, unknown> = {};
try {
  lscache.resetBucket();
  legacy[CACHE_KEYS.NAME] = lscache.get(CACHE_KEYS.NAME);
  legacy[CACHE_KEYS.EMAIL] = lscache.get(CACHE_KEYS.EMAIL);
} catch {
  // ignore
}
lscache.setBucket('zoomment-');
try {
  Object.keys(legacy).forEach(key => {
    const value = legacy[key];
    if (typeof value === 'string' && value && lscache.get(key) === null) {
      lscache.set(key, value);
    }
  });
} catch {
  // ignore
}

export const cacheGet = (key: string): string => {
  try {
    const value = lscache.get(key);
    return typeof value === 'string' ? value : '';
  } catch {
    return '';
  }
};

export const cacheSet = (key: string, value: string) => {
  try {
    lscache.set(key, value);
  } catch {
    // ignore
  }
};
