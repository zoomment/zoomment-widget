import './i18n';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, setOwner, setSiteStatus } from '../store/slices/authSlice';
import { focusById, OWNER_TITLE_ID } from '../components/OwnerPanelHost';
import { ErrorText, LinkButton } from '../components/ui/style';
import Dashboard, { SiteTotals } from './Dashboard';
import Settings, { BACK_BUTTON_ID } from './Settings';
import ConnectSite from './ConnectSite';
import { getOwnerSite, OwnerSiteResponse } from './api';
import { readSeen, writeSeen } from './model';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import { Status, SkeletonBar } from './style';
import {
  Head,
  TitleBlock,
  Title,
  Domain,
  Totals,
  HeadActions,
  HeadButton,
  CloseButton,
  Single
} from './popup.style';

export const SETTINGS_BUTTON_ID = 'zoomment-owner-settings';

type Props = { onClose: () => void };

/**
 * The dashboard inside the dialog (lazy chunk). Connected: pages and comments side by
 * side, with settings in their place. Not connected: the meta-tag connect flow.
 */
export default function OwnerPanel({ onClose }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const request = useOwnerRequest();
  const mounted = useMounted();
  const [site, setSite] = useState<OwnerSiteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'pages' | 'settings'>('pages');
  const [totals, setTotals] = useState<SiteTotals | null>(null);
  const openedAt = useRef(Date.now());

  const loadSite = useCallback(async () => {
    setError(null);
    setSite(null);
    const result = await request(getOwnerSite);
    if (!mounted.current) return;
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSite(result.data);
    if (result.data.connected) dispatch(setOwner(true));
    else
      dispatch(
        setSiteStatus({ connected: false, ownedByOther: !!result.data.ownedByOther })
      );
  }, [dispatch, request, mounted]);

  useEffect(() => {
    loadSite();
  }, [loadSite]);

  const connected = !!site?.connected;
  const connectedDomain = site?.connected ? site.site.domain : '';
  const domain = site
    ? site.connected
      ? site.site.domain
      : site.domain
    : window.location.hostname;

  // "New" markers compare against the last close; the new check time is saved on close
  const seenAt = useMemo(
    () => (connectedDomain ? readSeen(connectedDomain) : null),
    [connectedDomain]
  );
  useEffect(() => {
    if (!connectedDomain) return;
    return () => writeSeen(connectedDomain, openedAt.current);
  }, [connectedDomain]);

  const showView = (next: 'pages' | 'settings') => {
    setView(next);
    focusById(next === 'settings' ? BACK_BUTTON_ID : SETTINGS_BUTTON_ID);
  };

  const onDisconnected = () => {
    dispatch(setSiteStatus({ connected: false, ownedByOther: false }));
    setView('pages');
    setTotals(null);
    loadSite();
  };

  const onAccountDeleted = () => {
    onClose();
    dispatch(logout());
  };

  const plural = (n: number, one: string, many: string) => (
    <>
      <b>{n}</b> {n === 1 ? t(one) : t(many)}
    </>
  );

  const header = (
    <Head>
      <TitleBlock>
        <Title id={OWNER_TITLE_ID}>
          {site && !connected ? t('CONNECT_TITLE') : t('DASHBOARD')}
        </Title>
        <Domain>{domain}</Domain>
      </TitleBlock>
      {connected && totals && (
        <Totals>
          {plural(totals.pages, 'PAGE_LOWER', 'PAGES_LOWER')} ·{' '}
          {plural(totals.comments, 'COMMENT_LOWER', 'COMMENTS_LOWER')} ·{' '}
          {plural(totals.views, 'VIEW_LOWER', 'VIEWS_LOWER')}
        </Totals>
      )}
      <HeadActions>
        {connected && view === 'pages' && (
          <HeadButton
            id={SETTINGS_BUTTON_ID}
            type="button"
            onClick={() => showView('settings')}
          >
            {t('SETTINGS')}
          </HeadButton>
        )}
        <CloseButton
          type="button"
          onClick={onClose}
          aria-label={t('CLOSE')}
          title={t('CLOSE')}
        >
          <CloseOutlined aria-hidden />
        </CloseButton>
      </HeadActions>
    </Head>
  );

  let body: React.ReactNode;
  if (error) {
    body = (
      <Single>
        <Status>
          <ErrorText role="alert">{error}</ErrorText>
          <LinkButton type="button" onClick={loadSite}>
            {t('RETRY')}
          </LinkButton>
        </Status>
      </Single>
    );
  } else if (!site) {
    body = (
      <Single aria-busy="true">
        <Status aria-hidden>
          <SkeletonBar $w="60%" />
          <SkeletonBar $w="40%" />
        </Status>
      </Single>
    );
  } else if (!site.connected) {
    body = (
      <Single>
        <ConnectSite
          domain={site.domain}
          metaTag={site.metaTag}
          ownedByOther={!!site.ownedByOther}
          onConnected={data => {
            setSite(data);
            dispatch(setOwner(true));
            setView('pages');
          }}
        />
      </Single>
    );
  } else {
    body = (
      <>
        {/* Stays mounted under settings so both panes keep their state */}
        <Dashboard
          domain={domain}
          seenAt={seenAt}
          onTotals={setTotals}
          hidden={view !== 'pages'}
        />
        {view === 'settings' && (
          <Single>
            <Settings
              domain={domain}
              email={user?.email}
              onBack={() => showView('pages')}
              onDisconnected={onDisconnected}
              onAccountDeleted={onAccountDeleted}
            />
          </Single>
        )}
      </>
    );
  }

  return (
    <>
      {header}
      {body}
    </>
  );
}
