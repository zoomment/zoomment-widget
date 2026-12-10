import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import FileOutlined from '@ant-design/icons/FileOutlined';
import MessageOutlined from '@ant-design/icons/MessageOutlined';
import { ErrorText, LinkButton } from '../components/ui/style';
import { listOwnerPages, OwnerPage, OwnerPagesList } from './api';
import { pageIsNew, pagePath, Removal, removedSince } from './model';
import { useDebounced, SEARCH_DELAY } from './useDebounced';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import { clearOnEscape } from './CommentsPane';
import { Pill, VisuallyHidden } from './style';
import {
  ListPane,
  PaneTools,
  Search,
  Scroll,
  PageList,
  PageItem,
  PageButton,
  PageIcon,
  PageLine,
  Path,
  PageMeta,
  ListEnd,
  MoreLink,
  StateBox,
  SkeletonItem,
  SkeletonLine
} from './popup.style';

export const PAGE_SEARCH_ID = 'zoomment-owner-page-search';

type Props = {
  domain: string;
  seenAt: number | null;
  selected: string | null;
  removals: Record<string, Removal>;
  hidden?: boolean;
  onSelect: (pageId: string | null) => void;
  onTotals: (totals: OwnerPagesList['totals'], fetchedAt: number) => void;
};

type Status = 'loading' | 'ready' | 'error';

/** Left pane: search, "All comments", then pages by latest comment, 50 at a time. */
export default function PagesPane({
  domain,
  seenAt,
  selected,
  removals,
  hidden,
  onSelect,
  onTotals
}: Props) {
  const { t } = useTranslation();
  const request = useOwnerRequest();
  const mounted = useMounted();
  const [input, setInput] = useState('');
  const q = useDebounced(input.trim(), SEARCH_DELAY);
  const [pages, setPages] = useState<OwnerPage[]>([]);
  const [siteComments, setSiteComments] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState('');
  const [fetchedAt, setFetchedAt] = useState(0);
  const latest = useRef(0);
  const onTotalsRef = useRef(onTotals);
  onTotalsRef.current = onTotals;

  const load = useCallback(async () => {
    const id = ++latest.current;
    setStatus('loading');
    // A "Load more" for the previous list may still be running; its answer is dropped
    setLoadingMore(false);
    setMoreError('');
    const result = await request(() => listOwnerPages({ q }));
    // A newer search started meanwhile: its answer wins
    if (!mounted.current || id !== latest.current) return;
    if (!result.ok) {
      setError(result.error);
      setStatus('error');
      return;
    }
    const now = Date.now();
    setPages(result.data.pages);
    setHasMore(result.data.hasMore);
    setSiteComments(result.data.totals.comments);
    setFetchedAt(now);
    setStatus('ready');
    onTotalsRef.current(result.data.totals, now);
  }, [q, request, mounted]);

  useEffect(() => {
    load();
  }, [load]);

  const loadMore = async () => {
    const id = latest.current;
    setLoadingMore(true);
    setMoreError('');
    const result = await request(() => listOwnerPages({ q, skip: pages.length }));
    if (!mounted.current || id !== latest.current) return;
    setLoadingMore(false);
    if (!result.ok) {
      setMoreError(result.error);
      return;
    }
    setPages(prev => {
      const known = new Set(prev.map(p => p.pageId));
      return [...prev, ...result.data.pages.filter(p => !known.has(p.pageId))];
    });
    setHasMore(result.data.hasMore);
  };

  const plural = (n: number, one: string, many: string) =>
    `${n} ${n === 1 ? t(one) : t(many)}`;

  const row = (
    key: string,
    pageId: string | null,
    label: React.ReactNode,
    meta: string,
    fresh: boolean,
    title?: string
  ) => (
    <PageItem key={key}>
      <PageButton
        type="button"
        data-page-key={key}
        aria-current={selected === pageId ? 'true' : undefined}
        onClick={() => onSelect(pageId)}
        title={title}
      >
        <PageIcon aria-hidden>{pageId ? <FileOutlined /> : <MessageOutlined />}</PageIcon>
        <PageLine>
          {label}
          {fresh && <Pill>{t('NEW_BADGE')}</Pill>}
        </PageLine>
        <PageMeta>{meta}</PageMeta>
      </PageButton>
    </PageItem>
  );

  let list: React.ReactNode;
  if (status === 'loading') {
    list = (
      <div aria-busy="true">
        <VisuallyHidden>{t('LOADING')}</VisuallyHidden>
        {['70%', '52%', '64%', '45%', '58%'].map(w => (
          <SkeletonItem key={w} aria-hidden>
            <SkeletonLine $w={w} />
            <SkeletonLine $w="34%" />
          </SkeletonItem>
        ))}
      </div>
    );
  } else if (status === 'error') {
    list = (
      <StateBox>
        <ErrorText role="alert">{error}</ErrorText>
        <LinkButton type="button" onClick={load}>
          {t('RETRY')}
        </LinkButton>
      </StateBox>
    );
  } else {
    const allCount = Math.max(0, siteComments - removedSince(removals, fetchedAt));
    list = (
      <>
        <PageList aria-label={t('PAGES_LIST')}>
          {row(
            'all',
            null,
            <span>{t('ALL_COMMENTS')}</span>,
            plural(allCount, 'COMMENT_LOWER', 'COMMENTS_LOWER'),
            false
          )}
          {pages.map(page => {
            const count = Math.max(
              0,
              page.comments - removedSince(removals, fetchedAt, page.pageId)
            );
            const comments = plural(count, 'COMMENT_LOWER', 'COMMENTS_LOWER');
            // Views only when there are some: "0 views" on most rows is noise
            const meta =
              page.views > 0
                ? `${comments} · ${plural(page.views, 'VIEW_LOWER', 'VIEWS_LOWER')}`
                : comments;
            return row(
              `page:${page.pageId}`,
              page.pageId,
              <Path>{pagePath(page.pageId, domain)}</Path>,
              meta,
              pageIsNew(page.lastCommentAt, seenAt),
              page.pageId
            );
          })}
        </PageList>
        {pages.length === 0 && (
          <StateBox>{q ? t('NO_PAGES_MATCH') : t('NO_PAGES')}</StateBox>
        )}
        {hasMore && (
          <ListEnd>
            {moreError && <ErrorText role="alert">{moreError}</ErrorText>}
            <MoreLink type="button" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? t('LOADING') : t('LOAD_MORE_PAGES')}
            </MoreLink>
          </ListEnd>
        )}
      </>
    );
  }

  return (
    <ListPane aria-label={t('PAGES_LIST')} hidden={hidden}>
      <PaneTools>
        <Search
          id={PAGE_SEARCH_ID}
          type="search"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={clearOnEscape(input, () => setInput(''))}
          placeholder={t('SEARCH_PAGES')}
          aria-label={t('SEARCH_PAGES')}
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
        />
      </PaneTools>
      <Scroll>{list}</Scroll>
    </ListPane>
  );
}
