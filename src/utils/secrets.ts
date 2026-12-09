// Stores `commentId -> secret` for comments created by this browser so that
// guests can see/delete their own comments later.
export const SECRETS_KEY = 'zoomment-secrets';
const MAX_ENTRIES = 500;

type SecretMap = Record<string, string>;

const read = (): SecretMap => {
  try {
    const raw = window.localStorage.getItem(SECRETS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const write = (map: SecretMap) => {
  try {
    window.localStorage.setItem(SECRETS_KEY, JSON.stringify(map));
  } catch {
    // storage unavailable or full
  }
};

export const getSecret = (id: string): string | undefined => {
  const value = read()[id];
  return typeof value === 'string' && value ? value : undefined;
};

export const hasSecret = (id: string) => !!getSecret(id);

export const saveSecret = (id: string, secret: string) => {
  if (!id || !secret) return;
  const map = read();
  delete map[id];
  map[id] = secret;
  const keys = Object.keys(map);
  // Drop oldest entries (insertion order) when over the cap
  for (let i = 0; i < keys.length - MAX_ENTRIES; i++) {
    delete map[keys[i]];
  }
  write(map);
};

export const removeSecret = (id: string) => {
  const map = read();
  if (!(id in map)) return;
  delete map[id];
  write(map);
};
