import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';

export const TOKEN_PARAM = 'zoommentToken';
const COOKIE_NAME = 'zoommentToken';

export type TokenPayload = {
  id: string;
  email?: string;
  name?: string;
  role?: number | string;
  exp?: number;
  /** Hostname the token was issued for (domain-scoped tokens); absent on legacy tokens */
  domain?: string;
  [key: string]: unknown;
};

const JWT_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/;

/**
 * Decodes a JWT payload without verifying the signature (the server does that).
 * Returns null when the token is not a structurally valid JWT or its payload
 * has no `id`. Never throws.
 */
export const decodeToken = (token: string | null | undefined): TokenPayload | null => {
  if (!token || typeof token !== 'string' || !JWT_SHAPE.test(token)) return null;
  try {
    const payload = jwtDecode<TokenPayload>(token);
    if (!payload || typeof payload !== 'object' || !payload.id) return null;
    return payload;
  } catch {
    return null;
  }
};

export const isTokenExpired = (payload: TokenPayload, now: number = Date.now()) =>
  typeof payload.exp === 'number' && payload.exp * 1000 <= now;

/** Valid structure, has `id`, and not expired. */
export const isUsableToken = (
  token: string | null | undefined,
  now: number = Date.now()
) => {
  const payload = decodeToken(token);
  return !!payload && !isTokenExpired(payload, now);
};

/** Scoped token issued for the page's hostname (legacy tokens have no domain). */
export const isScopedToken = (payload: TokenPayload | null | undefined) =>
  !!payload && typeof payload.domain === 'string' && !!payload.domain;

/**
 * A token can be used on this page only when it was issued for this hostname by code
 * sign-in. Old tokens without a domain (magic links, the former website dashboard) are
 * signed out: the server no longer lets them manage a site, and a fresh code sign-in is
 * one step. A token of another domain (e.g. a parent-domain cookie visible on a
 * subdomain) is ignored too: the visitor is treated as a guest.
 */
export const tokenMatchesHost = (
  payload: TokenPayload | null | undefined,
  hostname: string = window.location.hostname
) =>
  isScopedToken(payload) &&
  String(payload!.domain).toLowerCase() === hostname.toLowerCase();

/** Returns `url` with the zoommentToken query param removed (rest preserved). */
export const stripTokenParam = (url: string): string => {
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has(TOKEN_PARAM)) return url;
    parsed.searchParams.delete(TOKEN_PARAM);
    return parsed.toString();
  } catch {
    return url;
  }
};

/** Current page URL without the zoommentToken param; used as pageUrl when posting. */
export const getPageUrl = () => stripTokenParam(window.location.href);

export const removeTokenCookie = () => {
  const hostname = window.location.hostname;
  Cookies.remove(COOKIE_NAME, {
    path: '/',
    secure: true,
    sameSite: 'lax',
    domain: `.${hostname}`
  });
};

// Token received via the URL (magic link). Kept in memory because the param is
// removed from the address bar right after it is read.
let urlToken = '';
/**
 * Token from code sign-in, kept for this page view. The cookie persists it across reloads,
 * but browsers refuse the (secure) cookie on http:// pages; then this copy keeps the
 * session working until the page is left.
 */
let savedToken = '';

const consumeUrlToken = () => {
  let url: URL;
  try {
    url = new URL(window.location.href);
  } catch {
    return;
  }
  if (!url.searchParams.has(TOKEN_PARAM)) return;

  const candidate = url.searchParams.get(TOKEN_PARAM);
  if (candidate && isUsableToken(candidate)) {
    urlToken = candidate;
  }

  // Remove the token from the address bar (keeps other params and the hash).
  try {
    url.searchParams.delete(TOKEN_PARAM);
    window.history.replaceState(window.history.state, '', url.toString());
  } catch {
    // ignore (e.g. sandboxed iframes)
  }
};

/**
 * All values of the token cookie. Cookies set on a parent domain and on this host can
 * both be visible, so js-cookie's single value isn't enough.
 */
const getCookieTokens = (): string[] => {
  const values: string[] = [];
  let raw = '';
  try {
    raw = document.cookie || '';
  } catch {
    return values;
  }
  raw.split(';').forEach(part => {
    const index = part.indexOf('=');
    if (index === -1) return;
    if (part.slice(0, index).trim() !== COOKIE_NAME) return;
    const value = part.slice(index + 1).trim();
    try {
      values.push(decodeURIComponent(value));
    } catch {
      values.push(value);
    }
  });
  return values;
};

const usableHere = (token: string) => {
  const payload = decodeToken(token);
  return !!payload && !isTokenExpired(payload) && tokenMatchesHost(payload);
};

export const getToken = (): string => {
  consumeUrlToken();

  if (urlToken) {
    if (usableHere(urlToken)) return urlToken;
    urlToken = '';
  }

  let stale = false;
  for (const cookieToken of getCookieTokens()) {
    if (!cookieToken) continue;
    const payload = decodeToken(cookieToken);
    if (!payload || !isScopedToken(payload)) {
      stale = true;
      continue;
    }
    if (isTokenExpired(payload) || !tokenMatchesHost(payload)) continue;
    return cookieToken;
  }

  // Malformed or old (unscoped) token stored in the cookie: drop it, logged out.
  if (stale) removeTokenCookie();

  if (savedToken) {
    if (usableHere(savedToken)) return savedToken;
    savedToken = '';
  }
  return '';
};

/** Remembers a token from code sign-in for this page view; it replaces any magic-link token. */
export const rememberToken = (token: string) => {
  urlToken = '';
  savedToken = token;
};

/** Logs out: forgets the in-memory tokens and removes the cookie. */
export const clearToken = () => {
  urlToken = '';
  savedToken = '';
  removeTokenCookie();
};

export const getTokenPayload = (): TokenPayload | null => decodeToken(getToken());
