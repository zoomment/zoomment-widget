import Cookies from 'js-cookie';
import { getToken, rememberToken } from './getToken';

const COOKIE_NAME = 'zoommentToken';

// No store import here: auth code imports this module, and the store imports the slices.

/** Writes the token cookie (attributes unchanged from the original widget). */
export const writeTokenCookie = (token: string) => {
  const hostname = window.location.hostname;
  Cookies.set(COOKIE_NAME, token, {
    expires: 600,
    path: '/',
    secure: true,
    sameSite: 'lax',
    domain: `.${hostname}`
  });
};

/** Persists the current token (e.g. from a magic link) to the cookie; returns it. */
export const syncTokenToCookie = (): string => {
  const token = getToken();
  if (token) writeTokenCookie(token);
  return token;
};

/** Stores a token received from code sign-in; it replaces any magic-link token. */
export const saveToken = (token: string) => {
  rememberToken(token);
  writeTokenCookie(token);
};
