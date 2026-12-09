import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { useAppDispatch } from '../store/hooks';
import { commentDeleted } from '../store/slices/commentsSlice';
import { safeHttpUrl } from '../utils/config';
import { LoadMore } from '../components/Comments/style';
import { DangerButton, SecondaryButton, LinkButton, ErrorText, Spinner } from '../components/ui/style';
import { deleteOwnerComment, listOwnerComments, OwnerComment } from './api';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import {
  Center,
  Summary,
  List,
  Item,
  Meta,
  Author,
  Ltr,
  Badge,
  CommentBody,
  ItemFooter,
  PageLink,
  PageText,
  ConfirmBox
} from './style';

/** All comments of the site (every page), newest first, with delete. */
export default function CommentsTab() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const request = useOwnerRequest();
  const mounted = useMounted();
  const [items, setItems] = useState<OwnerComment[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<{ id: string; message: string } | null>(null);

  const load = useCallback(
    async (from: number) => {
      if (from === 0) setLoading(true);
      else setLoadingMore(true);
      setError(null);
      const result = await request(() => listOwnerComments(from));
      if (!mounted.current) return;
      setLoading(false);
      setLoadingMore(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const page = result.data;
      setItems(prev => {
        if (from === 0) return page.comments;
        const ids = new Set(prev.map(c => c._id));
        return [...prev, ...page.comments.filter(c => !ids.has(c._id))];
      });
      setTotal(page.total);
      setSkip(from + page.comments.length);
      setHasMore(page.hasMore);
    },
    [request, mounted]
  );

  useEffect(() => {
    load(0);
  }, [load]);

  const remove = async (comment: OwnerComment) => {
    setDeletingId(comment._id);
    setDeleteError(null);
    const result = await request(() => deleteOwnerComment(comment._id));
    if (!mounted.current) return;
    setDeletingId(null);
    if (!result.ok) {
      setDeleteError({ id: comment._id, message: result.error });
      return;
    }
    setConfirmId(null);
    // The server also deleted its replies
    const removed = items.filter(c => c._id === comment._id || c.parentId === comment._id).length;
    setItems(prev => prev.filter(c => c._id !== comment._id && c.parentId !== comment._id));
    setTotal(n => Math.max(0, n - Math.max(1, removed)));
    setSkip(n => Math.max(0, n - removed));
    // Keep the comment list under the panel in sync
    dispatch(commentDeleted(comment._id));
  };

  if (loading) {
    return (
      <Center>
        <Spinner aria-hidden /> {t('LOADING')}
      </Center>
    );
  }

  if (error && items.length === 0) {
    return (
      <Center style={{ flexDirection: 'column' }}>
        <ErrorText role="alert">{error}</ErrorText>
        <LinkButton type="button" onClick={() => load(0)}>
          {t('RETRY')}
        </LinkButton>
      </Center>
    );
  }

  if (items.length === 0) {
    return <Center>{t('NO_COMMENTS_YET')}</Center>;
  }

  return (
    <>
      <Summary>{t('TOTAL_COMMENTS', { count: total })}</Summary>
      <List>
        {items.map(comment => {
          const pageUrl = safeHttpUrl(comment.pageUrl);
          const confirming = confirmId === comment._id;
          const deleting = deletingId === comment._id;
          return (
            <Item key={comment._id}>
              <Meta>
                <Author>{comment.author}</Author>
                {comment.email && <Ltr>{comment.email}</Ltr>}
                <Ltr>{dayjs(comment.createdAt).format('DD MMM YYYY - HH:mm')}</Ltr>
                {comment.parentId && <Badge>{t('REPLY')}</Badge>}
              </Meta>
              <CommentBody>{comment.body}</CommentBody>
              <ItemFooter>
                {pageUrl ? (
                  <PageLink href={pageUrl} target="_blank" rel="noopener noreferrer" title={pageUrl}>
                    {comment.pageId || pageUrl}
                  </PageLink>
                ) : (
                  <PageText>{comment.pageId}</PageText>
                )}
                {!confirming && (
                  <LinkButton
                    type="button"
                    $danger
                    onClick={() => {
                      setConfirmId(comment._id);
                      setDeleteError(null);
                    }}
                  >
                    {t('DELETE')}
                  </LinkButton>
                )}
              </ItemFooter>
              {confirming && (
                <ConfirmBox role="group" aria-label={t('DELETE_COMMENT_CONFIRM')}>
                  <span style={{ flex: '1 1 160px' }}>{t('DELETE_COMMENT_CONFIRM')}</span>
                  <DangerButton
                    type="button"
                    disabled={deleting}
                    onClick={() => remove(comment)}
                    autoFocus
                  >
                    {deleting ? t('LOADING') : t('DELETE')}
                  </DangerButton>
                  <SecondaryButton type="button" disabled={deleting} onClick={() => setConfirmId(null)}>
                    {t('CANCEL')}
                  </SecondaryButton>
                </ConfirmBox>
              )}
              {deleteError?.id === comment._id && <ErrorText role="alert">{deleteError.message}</ErrorText>}
            </Item>
          );
        })}
      </List>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      {hasMore && (
        <LoadMore type="button" onClick={() => load(skip)} disabled={loadingMore}>
          {loadingMore ? t('LOADING') : t('LOAD_MORE')}
        </LoadMore>
      )}
    </>
  );
}
