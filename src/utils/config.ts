/** Returns `url` if it is an absolute http(s) URL, otherwise null. */
export const safeHttpUrl = (url: unknown): string | null => {
  if (typeof url !== 'string' || !url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
};
