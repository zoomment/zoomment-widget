// Parcel replaces process.env.* at build time; must be accessed statically.
// @ts-ignore - process.env is replaced by Parcel at build time
const dashboardEnv: string | undefined = process.env.REACT_APP_DASHBOARD_URL;

/** Base URL of the Zoomment website (RSS feeds, super-admin dashboard). */
export const DASHBOARD_URL = (dashboardEnv || 'https://zoomment.com').replace(/\/+$/, '');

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
