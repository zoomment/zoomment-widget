import { apiSilent, apiUrl } from '../utils/apiClient';
import { decodeEntities } from '../utils/entities';
import { OwnerSiteResponse } from '../utils/authApi';

export { getOwnerSite, requestConfirmCode } from '../utils/authApi';
export type { OwnerSiteResponse } from '../utils/authApi';

// Owner API: every route acts on the token's domain (the current site) only.

/** Page size of both dashboard lists (the server maximum) */
export const OWNER_PAGE_SIZE = 50;

export type OwnerComment = {
  _id: string;
  author: string;
  email: string;
  body: string;
  pageUrl: string;
  pageId: string;
  createdAt: string;
  parentId?: string | null;
  isVerified?: boolean;
};

export type OwnerCommentsPage = {
  comments: OwnerComment[];
  total: number;
  limit: number;
  skip: number;
  hasMore: boolean;
};

export type OwnerPage = {
  pageId: string;
  views: number;
  comments: number;
  /** ISO time of the newest comment, null without comments */
  lastCommentAt: string | null;
};

export type OwnerPagesList = {
  domain: string;
  pages: OwnerPage[];
  /** The whole site, whatever the search */
  totals: { pages: number; comments: number; views: number };
  /** Pages matching the search */
  total: number;
  skip: number;
  hasMore: boolean;
};

type ListOptions = { q?: string; skip?: number; limit?: number };

const query = (params: Record<string, string | number | undefined>) =>
  Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join('&');

const count = (value: unknown) => Math.max(0, Number(value) || 0);

/** Bodies/authors are stored HTML-escaped: decode for display as text (never as HTML). */
export const normalizeOwnerComment = (comment: OwnerComment): OwnerComment => ({
  ...comment,
  author: decodeEntities(comment.author),
  body: decodeEntities(comment.body)
});

/** Comments of the site (or of one page), newest first; `q` searches body, author and email. */
export const listOwnerComments = async ({
  pageId,
  q,
  skip = 0,
  limit = OWNER_PAGE_SIZE
}: ListOptions & { pageId?: string | null } = {}): Promise<OwnerCommentsPage> => {
  const data = await apiSilent<OwnerCommentsPage>(
    'GET',
    `/owner/comments?${query({ pageId: pageId || undefined, q: q?.trim(), skip: Math.max(0, skip | 0), limit })}`
  );
  const comments = Array.isArray(data?.comments)
    ? data.comments.map(normalizeOwnerComment)
    : [];
  return {
    comments,
    total: count(data?.total),
    limit: count(data?.limit) || limit,
    skip: count(data?.skip),
    hasMore: !!data?.hasMore
  };
};

export const deleteOwnerComment = (id: string) =>
  apiSilent<{ _id: string }>('DELETE', `/owner/comments/${encodeURIComponent(id)}`);

/** Pages of the site, most recently commented first; `q` searches the path. */
export const listOwnerPages = async ({
  q,
  skip = 0,
  limit = OWNER_PAGE_SIZE
}: ListOptions = {}): Promise<OwnerPagesList> => {
  const data = await apiSilent<Partial<OwnerPagesList>>(
    'GET',
    `/owner/pages?${query({ q: q?.trim(), skip: Math.max(0, skip | 0), limit })}`
  );
  const pages = (Array.isArray(data?.pages) ? data.pages : [])
    .filter((p): p is OwnerPage => !!p && typeof p.pageId === 'string')
    .map(p => ({
      pageId: p.pageId,
      views: count(p.views),
      comments: count(p.comments),
      lastCommentAt: typeof p.lastCommentAt === 'string' ? p.lastCommentAt : null
    }));
  const totals = data?.totals;
  return {
    domain: data?.domain || '',
    pages,
    totals: {
      pages: count(totals?.pages),
      comments: count(totals?.comments),
      views: count(totals?.views)
    },
    total: count(data?.total),
    skip: count(data?.skip),
    hasMore: !!data?.hasMore
  };
};

/** Verifies the meta tag (on `url`, default https://<domain>/) and connects the site. */
export const connectSite = (url?: string) =>
  apiSilent<OwnerSiteResponse>('POST', '/owner/site/connect', url ? { url } : {});

/** Needs a confirmation code from requestConfirmCode('delete-site'). */
export const disconnectSite = (code: string) =>
  apiSilent<{ _id: string }>('DELETE', '/owner/site', { code });

/** Needs a confirmation code from requestConfirmCode('delete-account'). */
export const deleteAccount = (code: string) =>
  apiSilent<{ _id: string }>('DELETE', '/users/me', { code });

/** The site's comment feed, served by the API */
export const rssUrl = (domain: string) => apiUrl(`/rss/${encodeURIComponent(domain)}`);
