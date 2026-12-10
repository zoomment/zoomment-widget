import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from '../store/hooks';
import { commentDeleted } from '../store/slices/commentsSlice';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { OWNER_PANEL_ID } from '../components/OwnerPanelHost';
import { deleteOwnerComment, OwnerComment, OwnerPagesList } from './api';
import { createDeleteQueue, Removal, removedSince } from './model';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import PagesPane, { PAGE_SEARCH_ID } from './PagesPane';
import CommentsPane, { DeleteState, PANE_TITLE_ID } from './CommentsPane';
import { VisuallyHidden } from './style';
import { Panes } from './popup.style';

/** One pane at a time below this width (the dialog fills the screen there) */
export const PHONE_QUERY = '(max-width: 640px)';

export type SiteTotals = OwnerPagesList['totals'];

type Props = {
  domain: string;
  seenAt: number | null;
  onTotals: (totals: SiteTotals) => void;
  /** Settings shown in its place */
  hidden?: boolean;
};

/**
 * Two panes: pages on one side, the chosen page's comments (or all comments) on the
 * other. Deleting dims a comment with Undo for a few seconds and only then calls the API;
 * deletions still waiting are sent when the dialog closes.
 */
export default function Dashboard({ domain, seenAt, onTotals, hidden }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const request = useOwnerRequest();
  const mounted = useMounted();
  const phone = useMediaQuery(PHONE_QUERY);
  const rootRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [pane, setPane] = useState<'list' | 'comments'>('list');
  // A fresh comments pane (no leftover search) each time a page is opened on a phone
  const [visit, setVisit] = useState(0);
  const [startQuery, setStartQuery] = useState('');
  const [deletes, setDeletes] = useState<Record<string, DeleteState>>({});
  const [removals, setRemovals] = useState<Record<string, Removal>>({});
  const [totals, setTotals] = useState<{ value: SiteTotals; fetchedAt: number } | null>(
    null
  );
  const [announcement, setAnnouncementState] = useState({ text: '', n: 0 });
  // New node per message so a repeated message is announced again
  const setAnnouncement = (text: string) =>
    setAnnouncementState(prev => ({ text, n: prev.n + 1 }));
  const focusKey = useRef<string | null>(null);
  // Loaded replies of each deleted comment: the server removes them with it
  const replyIds = useRef(new Map<string, string[]>());

  // Focus starts in the page search once the dashboard is there; not on phones, where it
  // would open the keyboard over the list
  useEffect(() => {
    if (phone) return;
    if (document.activeElement?.id === OWNER_PANEL_ID)
      document.getElementById(PAGE_SEARCH_ID)?.focus();
  }, []);

  // Header totals follow deletions in place
  useEffect(() => {
    if (!totals) return;
    const { value, fetchedAt } = totals;
    onTotals({
      ...value,
      comments: Math.max(0, value.comments - removedSince(removals, fetchedAt))
    });
  }, [totals, removals, onTotals]);

  // ----- Deletion with undo -----

  const commit = useRef<(id: string) => void>(() => undefined);
  commit.current = async (id: string) => {
    if (mounted.current) setDeletes(prev => ({ ...prev, [id]: 'deleting' }));
    const result = await request(() => deleteOwnerComment(id));
    if (result.ok) {
      // Keep the conversation under the dialog in sync
      [id, ...(replyIds.current.get(id) || [])].forEach(cid =>
        dispatch(commentDeleted(cid))
      );
      if (!mounted.current) return;
      if (document.activeElement?.getAttribute('data-fk') === `undo-${id}`)
        focusKey.current = `done-${id}`;
      setDeletes(prev => ({ ...prev, [id]: 'deleted' }));
      setRemovals(prev =>
        prev[id] ? { ...prev, [id]: { ...prev[id], committedAt: Date.now() } } : prev
      );
    } else if (mounted.current) {
      setDeletes(prev => ({ ...prev, [id]: { error: result.error } }));
      setRemovals(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setAnnouncement(t('ANNOUNCE_DELETE_FAILED'));
    }
  };

  const queue = useMemo(() => createDeleteQueue(id => commit.current(id)), []);
  // Closing the dialog sends the deletions still waiting for their undo window
  useEffect(() => () => queue.flush(), [queue]);

  const onDelete = (comment: OwnerComment, list: OwnerComment[]) => {
    const replies = list.filter(c => c.parentId === comment._id).map(c => c._id);
    replyIds.current.set(comment._id, replies);
    focusKey.current = `undo-${comment._id}`;
    setDeletes(prev => ({ ...prev, [comment._id]: 'pending' }));
    setRemovals(prev => ({
      ...prev,
      [comment._id]: {
        pageId: comment.pageId,
        count: 1 + replies.length,
        committedAt: null
      }
    }));
    setAnnouncement(t('ANNOUNCE_DELETED'));
    queue.schedule(comment._id);
  };

  const onUndo = (id: string) => {
    if (!queue.undo(id)) return;
    focusKey.current = `delete-${id}`;
    const drop = <T,>(prev: Record<string, T>) => {
      const next = { ...prev };
      delete next[id];
      return next;
    };
    setDeletes(drop);
    setRemovals(drop);
    setAnnouncement(t('ANNOUNCE_UNDONE'));
  };

  // ----- Navigation -----

  const onSelect = (pageId: string | null, query = '') => {
    setSelected(pageId);
    setStartQuery(query);
    if (phone) {
      setVisit(n => n + 1);
      setPane('comments');
      focusKey.current = 'pane-title';
    }
  };

  const onBack = () => {
    setPane('list');
    focusKey.current = 'selected-row';
  };

  // Move focus to what replaced the control just used (Undo, Delete, pane title, row)
  useEffect(() => {
    const key = focusKey.current;
    if (!key) return;
    focusKey.current = null;
    if (key === 'pane-title') document.getElementById(PANE_TITLE_ID)?.focus();
    else if (key === 'selected-row')
      rootRef.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    else rootRef.current?.querySelector<HTMLElement>(`[data-fk="${key}"]`)?.focus();
  });

  return (
    <Panes ref={rootRef} hidden={hidden}>
      <PagesPane
        domain={domain}
        seenAt={seenAt}
        selected={selected}
        removals={removals}
        hidden={phone && pane !== 'list'}
        onSelect={onSelect}
        onTotals={(value, fetchedAt) => setTotals({ value, fetchedAt })}
      />
      <CommentsPane
        key={`${selected ?? ''}:${visit}:${startQuery}`}
        domain={domain}
        seenAt={seenAt}
        pageId={selected}
        initialQuery={startQuery}
        onSearchAll={q => onSelect(null, q)}
        deletes={deletes}
        removals={removals}
        hidden={phone && pane !== 'comments'}
        onBack={phone ? onBack : undefined}
        onDelete={onDelete}
        onUndo={onUndo}
      />
      <VisuallyHidden role="status" aria-live="polite">
        <span key={announcement.n}>{announcement.text}</span>
      </VisuallyHidden>
    </Panes>
  );
}
