import './i18n';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, setOwner, setSiteStatus } from '../store/slices/authSlice';
import { ErrorText, LinkButton, Spinner } from '../components/ui/style';
import Dialog from './Dialog';
import CommentsTab from './CommentsTab';
import PagesTab from './PagesTab';
import SettingsTab from './SettingsTab';
import ConnectSite from './ConnectSite';
import { getOwnerSite, OwnerSiteResponse, superAdminUrl } from './api';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import {
  Header,
  HeaderText,
  Title,
  Domain,
  HeaderLink,
  CloseButton,
  TabList,
  Tab,
  Body,
  Center
} from './style';

type TabKey = 'comments' | 'pages' | 'settings';
const TABS: TabKey[] = ['comments', 'pages', 'settings'];
const TAB_LABELS: Record<TabKey, string> = {
  comments: 'TAB_COMMENTS',
  pages: 'TAB_PAGES',
  settings: 'TAB_SETTINGS'
};

const TITLE_ID = 'zoomment-owner-title';
const tabId = (key: TabKey) => `zoomment-owner-tab-${key}`;
const panelId = (key: TabKey) => `zoomment-owner-tabpanel-${key}`;

type Props = { onClose: () => void };

/**
 * Owner panel for the current site (lazy chunk). Connected: Comments / Pages / Settings.
 * Not connected: meta-tag connect flow.
 */
export default function OwnerPanel({ onClose }: Props) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const request = useOwnerRequest();
  const mounted = useMounted();
  const [site, setSite] = useState<OwnerSiteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>('comments');
  // Tabs stay mounted once opened so switching back keeps their state
  const [visited, setVisited] = useState<TabKey[]>(['comments']);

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
    else dispatch(setSiteStatus({ connected: false, ownedByOther: !!result.data.ownedByOther }));
  }, [dispatch, request, mounted]);

  useEffect(() => {
    loadSite();
  }, [loadSite]);

  const selectTab = (key: TabKey) => {
    setTab(key);
    setVisited(list => (list.includes(key) ? list : [...list, key]));
  };

  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const rtl = i18n.dir() === 'rtl';
    const step =
      e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : e.key === (rtl ? 'ArrowRight' : 'ArrowLeft') ? -1 : 0;
    let next: TabKey | null = null;
    if (step) next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length];
    if (e.key === 'Home') next = TABS[0];
    if (e.key === 'End') next = TABS[TABS.length - 1];
    if (!next) return;
    e.preventDefault();
    selectTab(next);
    const button = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`#${tabId(next)}`);
    button?.focus();
  };

  const domain = site
    ? site.connected
      ? site.site.domain
      : site.domain
    : window.location.hostname;

  const onDisconnected = () => {
    dispatch(setSiteStatus({ connected: false, ownedByOther: false }));
    setTab('comments');
    setVisited(['comments']);
    loadSite();
  };

  const onAccountDeleted = () => {
    onClose();
    dispatch(logout());
  };

  let content: React.ReactNode;
  if (error) {
    content = (
      <Center style={{ flexDirection: 'column' }}>
        <ErrorText role="alert">{error}</ErrorText>
        <LinkButton type="button" onClick={loadSite}>
          {t('RETRY')}
        </LinkButton>
      </Center>
    );
  } else if (!site) {
    content = (
      <Center>
        <Spinner aria-hidden /> {t('LOADING')}
      </Center>
    );
  } else if (!site.connected) {
    content = (
      <ConnectSite
        domain={site.domain}
        metaTag={site.metaTag}
        ownedByOther={!!site.ownedByOther}
        onConnected={data => {
          setSite(data);
          dispatch(setOwner(true));
          setVisited(['comments']);
          setTab('comments');
        }}
      />
    );
  } else {
    content = TABS.map(key => (
      <div
        key={key}
        id={panelId(key)}
        role="tabpanel"
        aria-labelledby={tabId(key)}
        hidden={key !== tab}
      >
        {visited.includes(key) && key === 'comments' && <CommentsTab />}
        {visited.includes(key) && key === 'pages' && <PagesTab />}
        {visited.includes(key) && key === 'settings' && (
          <SettingsTab
            domain={domain}
            email={user?.email}
            onDisconnected={onDisconnected}
            onAccountDeleted={onAccountDeleted}
          />
        )}
      </div>
    ));
  }

  return (
    <Dialog labelledBy={TITLE_ID} onClose={onClose}>
      <Header>
        <HeaderText>
          <Title id={TITLE_ID}>{t('ADMIN_TITLE')}</Title>
          <Domain title={domain}>{domain}</Domain>
        </HeaderText>
        {user?.role === 2 && (
          <HeaderLink href={superAdminUrl()} target="_blank" rel="noopener noreferrer">
            {t('OPEN_ADMIN')}
          </HeaderLink>
        )}
        <CloseButton type="button" onClick={onClose} aria-label={t('CLOSE')} title={t('CLOSE')}>
          <CloseOutlined aria-hidden />
        </CloseButton>
      </Header>
      {site?.connected && (
        <TabList role="tablist" aria-label={t('ADMIN_TITLE')} onKeyDown={onTabKeyDown}>
          {TABS.map(key => (
            <Tab
              key={key}
              id={tabId(key)}
              type="button"
              role="tab"
              aria-selected={tab === key}
              aria-controls={panelId(key)}
              tabIndex={tab === key ? 0 : -1}
              $active={tab === key}
              onClick={() => selectTab(key)}
            >
              {t(TAB_LABELS[key])}
            </Tab>
          ))}
        </TabList>
      )}
      <Body>{content}</Body>
    </Dialog>
  );
}
