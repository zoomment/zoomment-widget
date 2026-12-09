import { apiSilent } from '../utils/apiClient';
import { decodeEntities } from '../utils/entities';
import { DASHBOARD_URL } from '../utils/config';
import { OwnerSiteResponse } from '../utils/authApi';

export { getOwnerSite, requestConfirmCode } from '../utils/authApi';
export type { OwnerSiteResponse } from '../utils/authApi';

// Owner API: every route acts on the token's domain (the current site) only.

export const OWNER_COMMENTS_LIMIT = 20;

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

export type PageViews = { pageId: string; count: number };

/** Bodies/authors are stored HTML-escaped: decode for display as text (never as HTML). */
export const normalizeOwnerComment = (comment: OwnerComment): OwnerComment => ({
  ...comment,
  author: decodeEntities(comment.author),
  body: decodeEntities(comment.body)
});

export const listOwnerComments = async (
  skip = 0,
  limit = OWNER_COMMENTS_LIMIT
): Promise<OwnerCommentsPage> => {
  const data = await apiSilent<OwnerCommentsPage>(
    'GET',
    `/owner/comments?skip=${Math.max(0, skip | 0)}&limit=${limit}`
  );
  const comments = Array.isArray(data?.comments) ? data.comments.map(normalizeOwnerComment) : [];
  return {
    comments,
    total: Number(data?.total) || 0,
    limit: Number(data?.limit) || limit,
    skip: Number(data?.skip) || 0,
    hasMore: !!data?.hasMore
  };
};

export const deleteOwnerComment = (id: string) =>
  apiSilent<{ _id: string }>('DELETE', `/owner/comments/${encodeURIComponent(id)}`);

/** Most viewed first. */
export const sortPages = (pages: unknown): PageViews[] =>
  (Array.isArray(pages) ? pages : [])
    .filter(
      (p): p is PageViews =>
        !!p && typeof p.pageId === 'string' && typeof p.count === 'number'
    )
    .slice()
    .sort((a, b) => b.count - a.count || a.pageId.localeCompare(b.pageId));

export const listOwnerPages = async () => {
  const data = await apiSilent<{ domain: string; pages: PageViews[] }>('GET', '/owner/pages');
  return { domain: data?.domain || '', pages: sortPages(data?.pages) };
};

/** Verifies the meta tag (on `url`, default https://<domain>/) and connects the site. */
export const connectSite = (url?: string) =>
  apiSilent<OwnerSiteResponse>('POST', '/owner/site/connect', url ? { url } : {});

/** Needs a confirmation code from requestConfirmCode(). */
export const disconnectSite = (code: string) =>
  apiSilent<{ _id: string }>('DELETE', '/owner/site', { code });

/** Needs a confirmation code from requestConfirmCode(). */
export const deleteAccount = (code: string) =>
  apiSilent<{ _id: string }>('DELETE', '/users/me', { code });

export const rssUrl = (domain: string) => `${DASHBOARD_URL}/rss/${encodeURIComponent(domain)}`;

export const superAdminUrl = () => `${DASHBOARD_URL}/dashboard/admin`;
