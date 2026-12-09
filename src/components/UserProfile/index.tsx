import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import DashboardOutlined from '@ant-design/icons/DashboardOutlined';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchSiteStatus,
  loadUser,
  logout,
  openOwnerPanel,
  openSignIn
} from '../../store/slices/authSlice';
import SignIn from '../SignIn';
import OwnerPanelHost from '../OwnerPanelHost';
import { LinkButton } from '../ui/style';
import {
  Bar,
  Who,
  Name,
  Email,
  Actions,
  DashboardButton,
  ConnectLine
} from './style';

/**
 * Profile bar above the editor. Signed out: "Sign in". Signed in: name/email, Logout,
 * Dashboard for site owners, "Own this site? Connect it" when the site is unclaimed.
 */
function UserProfile() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const auth = useAppSelector(state => state.auth);
  const { token, status, user, isOwner, scoped, site } = auth;
  const loadedFor = useRef('');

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

  if (!signedIn) {
    return (
      <>
        {auth.signInOpen ? (
          <SignIn />
        ) : (
          <Bar>
            <Actions>
              {/* After a guest comment, the link doubles as a subtle hint */}
              <LinkButton type="button" onClick={() => dispatch(openSignIn())}>
                {auth.guestPosted ? t('GUEST_HINT') : t('SIGN_IN')}
              </LinkButton>
            </Actions>
          </Bar>
        )}
      </>
    );
  }

  const name = user?.name;
  const email = user?.email;

  return (
    <>
      <Bar>
        <Who title={email || name}>
          {name ? <Name>{name}</Name> : <Name>{email}</Name>}
          {name && email && <Email>{email}</Email>}
        </Who>
        <Actions>
          {isOwner && (
            <DashboardButton
              type="button"
              aria-haspopup="dialog"
              onClick={() => dispatch(openOwnerPanel())}
            >
              <DashboardOutlined aria-hidden />
              {t('DASHBOARD')}
            </DashboardButton>
          )}
          <LinkButton type="button" onClick={() => dispatch(logout())}>
            {t('LOGOUT')}
          </LinkButton>
        </Actions>
      </Bar>
      {canConnect && !auth.signInOpen && (
        <ConnectLine>
          {t('OWN_THIS_SITE')}
          <LinkButton type="button" aria-haspopup="dialog" onClick={() => dispatch(openOwnerPanel())}>
            {t('CONNECT_IT')}
          </LinkButton>
        </ConnectLine>
      )}
      {auth.signInOpen && <SignIn />}
      {auth.ownerPanelOpen && <OwnerPanelHost />}
    </>
  );
}

export default UserProfile;
