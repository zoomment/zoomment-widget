import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import CaretDownFilled from '@ant-design/icons/CaretDownFilled';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getComments, SortOrder } from '../../store/slices/commentsSlice';
import { getVisitors } from '../../store/slices/visitorsSlice';
import {
  closeOwnerPanel,
  fetchSiteStatus,
  loadUser,
  openOwnerPanel,
  openSignIn
} from '../../store/slices/authSlice';
import { OWNER_TOGGLE_ID } from '../OwnerPanelHost';
import AccountMenu from './AccountMenu';
import { Bar, Counts, Muted, Tools, Account, SortLabel, TextButton } from './style';

export const SIGN_IN_TOGGLE_ID = 'zoomment-signin-toggle';

type Props = {
  gravatar: string | null;
  /** data-visitors="true": count (and show) page views */
  showViews: boolean;
  pageId: string;
};

/** Count, views, sort, Dashboard and the account control: one bar above everything. */
export default function TopBar({ gravatar, showViews, pageId }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { total, loading, sort } = useAppSelector(state => state.comments);
  const views = useAppSelector(state => state.visitors.count);
  const auth = useAppSelector(state => state.auth);
  const { token, status, isOwner, scoped, site } = auth;
  const loadedFor = useRef('');

  useEffect(() => {
    if (showViews) dispatch(getVisitors());
  }, [dispatch, showViews, pageId]);

  // Confirm the session (and owner status) once per token
  useEffect(() => {
    if (token && status === 'loading' && loadedFor.current !== token) {
      loadedFor.current = token;
      dispatch(loadUser());
    }
  }, [dispatch, token, status]);

  // Signed-in non-owners: check lazily whether the site is unclaimed
  useEffect(() => {
    if (status === 'authenticated' && scoped && !isOwner && site === null) {
      dispatch(fetchSiteStatus());
    }
  }, [dispatch, status, scoped, isOwner, site]);

  const signedIn = !!token && status !== 'guest';
  // Legacy tokens can't be checked; the owner panel will ask them to sign in again.
  const canConnect =
    signedIn &&
    status === 'authenticated' &&
    !isOwner &&
    (scoped ? !!site && !site.connected && !site.ownedByOther : true);

  const countText =
    loading && total === 0
      ? t('COMMENTS')
      : total === 0
        ? t('NO_COMMENTS_YET')
        : `${total} ${total === 1 ? t('COMMENT') : t('COMMENTS')}`;

  return (
    <Bar>
      <Counts>
        <strong aria-live="polite">{countText}</strong>
        {showViews && views > 0 && (
          <Muted>
            · {views} {views === 1 ? t('VIEW_LOWER') : t('VIEWS_LOWER')}
          </Muted>
        )}
      </Counts>
      <Tools>
        <SortLabel>
          {t('SORT')}
          <select
            value={sort}
            onChange={e => {
              const next = e.target.value as SortOrder;
              if (next !== sort) dispatch(getComments(next));
            }}
          >
            <option value="desc">{t('NEWEST')}</option>
            <option value="asc">{t('OLDEST')}</option>
          </select>
          <CaretDownFilled aria-hidden />
        </SortLabel>
        {isOwner && signedIn && (
          <TextButton
            id={OWNER_TOGGLE_ID}
            type="button"
            $active={auth.ownerPanelOpen}
            aria-haspopup="dialog"
            aria-expanded={auth.ownerPanelOpen}
            onClick={() =>
              dispatch(auth.ownerPanelOpen ? closeOwnerPanel() : openOwnerPanel())
            }
          >
            {t('DASHBOARD')}
          </TextButton>
        )}
      </Tools>
      <Account>
        {signedIn ? (
          <AccountMenu gravatar={gravatar} canConnect={canConnect} />
        ) : (
          <TextButton
            id={SIGN_IN_TOGGLE_ID}
            type="button"
            $active={auth.signInOpen}
            aria-expanded={auth.signInOpen}
            onClick={() => dispatch(openSignIn())}
          >
            {t('SIGN_IN')}
          </TextButton>
        )}
      </Account>
    </Bar>
  );
}
