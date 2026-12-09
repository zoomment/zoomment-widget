import { apiSilent } from './apiClient';
import { getPageUrl } from './getToken';

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  role?: number;
};

export type VerifyResponse = {
  token: string;
  user: AuthUser;
  isOwner: boolean;
};

export type MeResponse = AuthUser & {
  /** Token domain; null for legacy (non-scoped) tokens */
  domain: string | null;
  isOwner: boolean;
};

export type OwnerSiteResponse =
  | { connected: false; domain: string; metaTag: string; ownedByOther: boolean }
  | {
      connected: true;
      site: { _id: string; domain: string; createdAt: string };
      metaTag: string;
    };

/** Emails a 6-digit sign-in code for the current page's domain. */
export const requestLoginCode = (email: string) =>
  apiSilent<{ message: string }>('POST', '/auth/code', {
    email: email.trim(),
    pageUrl: getPageUrl(),
    purpose: 'login'
  });

/** Exchanges the code for a token scoped to the current page's domain. */
export const verifyLoginCode = (email: string, code: string) =>
  apiSilent<VerifyResponse>('POST', '/auth/verify', {
    email: email.trim(),
    code,
    pageUrl: getPageUrl()
  });

/** Emails a confirmation code for a dangerous action to the signed-in user. */
export const requestConfirmCode = () =>
  apiSilent<{ message: string }>('POST', '/auth/code', { purpose: 'confirm' });

export const getMe = () => apiSilent<MeResponse>('GET', '/users/me');

export const getOwnerSite = () => apiSilent<OwnerSiteResponse>('GET', '/owner/site');
