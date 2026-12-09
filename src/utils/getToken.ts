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
export const isUsableToken = (token: string | null | undefined, now: number = Date.now()) => {
  const payload = decodeToken(token);
  return !!payload && !isTokenExpired(payload, now);
};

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

export const getToken = (): string => {
  consumeUrlToken();

  if (urlToken) {
    if (isUsableToken(urlToken)) return urlToken;
    urlToken = '';
  }

  const cookieToken = Cookies.get(COOKIE_NAME);
  if (!cookieToken) return '';

  const payload = decodeToken(cookieToken);
  if (!payload) {
    // Malformed token stored in the cookie: drop it and treat as logged out.
    removeTokenCookie();
    return '';
  }
  if (isTokenExpired(payload)) return '';

  return cookieToken;
};

/** Logs out: forgets the in-memory URL token and removes the cookie. */
export const clearToken = () => {
  urlToken = '';
  removeTokenCookie();
};

export const getTokenPayload = (): TokenPayload | null => decodeToken(getToken());
