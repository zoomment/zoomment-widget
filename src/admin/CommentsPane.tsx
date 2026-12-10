import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import { ErrorText, LinkButton } from '../components/ui/style';
import { safeHttpUrl } from '../utils/config';
import { listOwnerComments, OwnerComment } from './api';
import { isNewSince, pagePath, relativeTime, Removal, removedSince, withReplies } from './model';
import { useDebounced, SEARCH_DELAY } from './useDebounced';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import {
  Comments,
  CommentItem,
  Meta,
  MetaInfo,
  Author,
  Ltr,
  Tag,
  CommentBody,
  CommentFoot,
  PageLink,
  PageText,
  FootActions,
  Pill,
  VisuallyHidden
} from './style';
import {
  Pane,
  PaneHead,
  PaneTitleRow,
  PaneTitle,
  PaneCount,
  PaneSearch,
  BackToList,
  CommentScroll,
  MoreLink,
  StateBox,
  SkeletonItem,
  SkeletonLine
} from './popup.style';

export const PANE_TITLE_ID = 'zoomment-owner-pane-title';

export type DeleteState = 'pending' | 'deleting' | 'deleted' | { error: string };
/** Deleted or waiting for its undo window to end */
export const hides = (state: DeleteState | undefined) => !!state && typeof state === 'string';

type Props = {
  domain: string;
  seenAt: number | null;
  /** null: every comment of the site */
  pageId: string | null;
  deletes: Record<string, DeleteState>;
  removals: Record<string, Removal>;
  hidden?: boolean;
  /** Phones: back to the page list */
  onBack?: () => void;
  onDelete: (comment: OwnerComment, list: OwnerComment[]) => void;
  onUndo: (id: string) => void;
};

type Status = 'loading' | 'ready' | 'error';

/** Right pane: the chosen page's comments (or all), newest first, with search and delete. */
export default function CommentsPane({
  domain,
  seenAt,
  pageId,
  deletes,
  removals,
  hidden,
  onBack,
  onDelete,
  onUndo
}: Props) {
  const { t, i18n } = useTranslation();
  const request = useOwnerRequest();
  const mounted = useMounted();
  const [input, setInput] = useState('');
  const q = useDebounced(input.trim(), SEARCH_DELAY);
  const [comments, setComments] = useState<OwnerComment[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState('');
  const [fetchedAt, setFetchedAt] = useState(0);
  const latest = useRef(0);
  const lang = i18n.language;

  const load = useCallback(async () => {
    const id = ++latest.current;
    setStatus('loading');
    setMoreError('');
    const result = await request(() => listOwnerComments({ pageId, q }));
    if (!mounted.current || id !== latest.current) return;
    if (!result.ok) {
      setError(result.error);
      setStatus('error');
      return;
    }
    setComments(result.data.comments);
    setTotal(result.data.total);
    setHasMore(result.data.hasMore);
    setFetchedAt(Date.now());
    setStatus('ready');
  }, [pageId, q, request, mounted]);

  useEffect(() => {
    load();
  }, [load]);

  // Comments the server removed since this list loaded: later pages start that much earlier
  const committedHere = useMemo(() => {
    const ids = Object.keys(removals).filter(id => {
      const committedAt = removals[id].committedAt;
      return committedAt !== null && committedAt > fetchedAt;
    });
    const gone = withReplies(ids, comments);
    return comments.filter(c => gone.has(c._id)).length;
  }, [removals, comments, fetchedAt]);

  const loadMore = async () => {
    const id = latest.current;
    setLoadingMore(true);
    setMoreError('');
    const result = await request(() =>
      listOwnerComments({ pageId, q, skip: Math.max(0, comments.length - committedHere) })
    );
    if (!mounted.current || id !== latest.current) return;
    setLoadingMore(false);
    if (!result.ok) {
      setMoreError(result.error);
      return;
    }
    setComments(prev => {
      const known = new Set(prev.map(c => c._id));
      return [...prev, ...result.data.comments.filter(c => !known.has(c._id))];
    });
    setHasMore(result.data.hasMore);
  };

  const removed = useMemo(
    () => withReplies(Object.keys(deletes).filter(id => hides(deletes[id])), comments),
    [deletes, comments]
  );
  const count = Math.max(0, total - removedSince(removals, fetchedAt, pageId));
  const title = pageId ? pagePath(pageId, domain) : t('ALL_COMMENTS');
  const pageUrl = pageId ? safeHttpUrl(comments.find(c => safeHttpUrl(c.pageUrl))?.pageUrl || '') : null;

  const renderComment = (comment: OwnerComment) => {
    const state = deletes[comment._id];
    const parentGone = !!comment.parentId && removed.has(comment.parentId);
    const gone = removed.has(comment._id);
    const url = safeHttpUrl(comment.pageUrl);
    const path = pagePath(comment.pageId || '', domain);
    const date = new Date(comment.createdAt);
    let actions: React.ReactNode;
    if (state === 'pending') {
      actions = (
        <>
          <span>{t('DELETED')}</span>
          <LinkButton type="button" data-fk={`undo-${comment._id}`} onClick={() => onUndo(comment._id)}>
            {t('UNDO')}
          </LinkButton>
        </>
      );
    } else if (state === 'deleting' || state === 'deleted' || parentGone) {
      actions = (
        <span tabIndex={-1} data-fk={`done-${comment._id}`}>
          {t('DELETED')}
        </span>
      );
    } else {
      actions = (
        <LinkButton type="button" $danger data-fk={`delete-${comment._id}`} onClick={() => onDelete(comment, comments)}>
          {t('DELETE')}
        </LinkButton>
      );
    }
    return (
      <CommentItem key={comment._id} $removed={gone}>
        <Meta>
          <MetaInfo data-dim="">
            <Author>{comment.author}</Author>
            {comment.email && <Ltr>{comment.email}</Ltr>}
            <time dateTime={comment.createdAt} title={isNaN(date.getTime()) ? undefined : date.toLocaleString(lang)}>
              {relativeTime(comment.createdAt, lang)}
            </time>
            {comment.parentId && <Tag>{t('REPLY')}</Tag>}
            {isNewSince(comment.createdAt, seenAt) && <Pill>{t('NEW_BADGE')}</Pill>}
          </MetaInfo>
          <FootActions>{actions}</FootActions>
        </Meta>
        <CommentBody data-dim="" dir="auto">
          {comment.body}
        </CommentBody>
        {!pageId && (
          <CommentFoot data-dim="">
            {url ? (
              <PageLink href={url} target="_blank" rel="noopener noreferrer" title={url}>
                {path}
              </PageLink>
            ) : (
              <PageText>{path}</PageText>
            )}
          </CommentFoot>
        )}
        {state && typeof state === 'object' && <ErrorText role="alert">{state.error}</ErrorText>}
      </CommentItem>
    );
  };

  let body: React.ReactNode;
  if (status === 'loading') {
    body = (
      <div aria-busy="true">
        <VisuallyHidden>{t('LOADING')}</VisuallyHidden>
        {['82%', '64%', '74%'].map(w => (
          <SkeletonItem key={w} aria-hidden $flush>
            <SkeletonLine $w="30%" />
            <SkeletonLine $w={w} />
          </SkeletonItem>
        ))}
      </div>
    );
  } else if (status === 'error') {
    body = (
      <StateBox $flush>
        <ErrorText role="alert">{error}</ErrorText>
        <LinkButton type="button" onClick={load}>
          {t('RETRY')}
        </LinkButton>
      </StateBox>
    );
  } else if (comments.length === 0) {
    body = <StateBox $flush>{q ? t('NO_COMMENTS_MATCH') : t('NO_COMMENTS_YET')}</StateBox>;
  } else {
    body = (
      <>
        <Comments>{comments.map(renderComment)}</Comments>
        {hasMore && (
          <>
            {moreError && <ErrorText role="alert">{moreError}</ErrorText>}
            <MoreLink type="button" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? t('LOADING') : t('LOAD_MORE_COMMENTS')}
            </MoreLink>
          </>
        )}
      </>
    );
  }

  return (
    <Pane aria-labelledby={PANE_TITLE_ID} hidden={hidden}>
      <PaneHead>
        {onBack && (
          <BackToList type="button" onClick={onBack}>
            <LeftOutlined aria-hidden />
            {t('PAGES_LIST')}
          </BackToList>
        )}
        <PaneTitleRow>
          <PaneTitle id={PANE_TITLE_ID} tabIndex={-1} title={pageId || undefined} dir={pageId ? 'ltr' : undefined}>
            {title}
          </PaneTitle>
          {status === 'ready' && (
            <PaneCount>
              {count} {count === 1 ? t('COMMENT_LOWER') : t('COMMENTS_LOWER')}
            </PaneCount>
          )}
          {pageUrl && (
            <PageLink href={pageUrl} target="_blank" rel="noopener noreferrer" title={pageUrl}>
              {t('OPEN_PAGE')}
            </PageLink>
          )}
        </PaneTitleRow>
        <PaneSearch
          type="search"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={t('SEARCH_COMMENTS')}
          aria-label={t('SEARCH_COMMENTS')}
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
        />
      </PaneHead>
      <CommentScroll>{body}</CommentScroll>
    </Pane>
  );
}
