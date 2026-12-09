import React from 'react';
import { useTranslation } from 'react-i18next';
import { Muted } from '../components/ui/style';
import ConfirmWithCode from './ConfirmWithCode';
import { deleteAccount, disconnectSite, rssUrl } from './api';
import { Section, SectionTitle, HeaderLink, Ltr } from './style';

type Props = {
  domain: string;
  email?: string;
  onDisconnected: () => void;
  onAccountDeleted: () => void;
};

export default function SettingsTab({ domain, email, onDisconnected, onAccountDeleted }: Props) {
  const { t } = useTranslation();
  const rss = rssUrl(domain);

  return (
    <>
      <Section aria-labelledby="zoomment-rss-title">
        <SectionTitle id="zoomment-rss-title">{t('RSS_FEED')}</SectionTitle>
        <Muted>{t('RSS_HINT')}</Muted>
        <HeaderLink href={rss} target="_blank" rel="noopener noreferrer">
          <Ltr>{rss}</Ltr>
        </HeaderLink>
      </Section>

      <Section aria-labelledby="zoomment-disconnect-title">
        <SectionTitle id="zoomment-disconnect-title">{t('DISCONNECT_SITE')}</SectionTitle>
        <Muted>{t('DISCONNECT_HINT')}</Muted>
        <ConfirmWithCode
          actionLabel={t('DISCONNECT_SITE')}
          confirmLabel={t('DISCONNECT')}
          email={email}
          perform={disconnectSite}
          onDone={onDisconnected}
        />
      </Section>

      <Section aria-labelledby="zoomment-delete-account-title">
        <SectionTitle id="zoomment-delete-account-title">{t('DELETE_ACCOUNT')}</SectionTitle>
        <Muted>{t('DELETE_ACCOUNT_HINT')}</Muted>
        <ConfirmWithCode
          actionLabel={t('DELETE_ACCOUNT')}
          confirmLabel={t('DELETE_ACCOUNT_CONFIRM')}
          email={email}
          perform={deleteAccount}
          onDone={onAccountDeleted}
        />
      </Section>
    </>
  );
}
