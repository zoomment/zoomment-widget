import React from 'react';
import { useTranslation } from 'react-i18next';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import { Muted, SurfaceHead, SurfaceTitle } from '../components/ui/style';
import ConfirmWithCode from './ConfirmWithCode';
import { deleteAccount, disconnectSite, rssUrl } from './api';
import {
  BackButton,
  DomainText,
  PageLink,
  Section,
  SectionText,
  SectionTitle
} from './style';

export const BACK_BUTTON_ID = 'zoomment-owner-back';

type Props = {
  domain: string;
  email?: string;
  onBack: () => void;
  onDisconnected: () => void;
  onAccountDeleted: () => void;
};

/** Settings open in place of the page list, with a way back. */
export default function Settings({
  domain,
  email,
  onBack,
  onDisconnected,
  onAccountDeleted
}: Props) {
  const { t } = useTranslation();
  const rss = rssUrl(domain);

  return (
    <>
      <SurfaceHead>
        <BackButton id={BACK_BUTTON_ID} type="button" onClick={onBack}>
          <LeftOutlined aria-hidden />
          {t('BACK')}
        </BackButton>
        <SurfaceTitle as="h3">
          {t('SETTINGS')}
          <DomainText>{domain}</DomainText>
        </SurfaceTitle>
      </SurfaceHead>

      <Section aria-labelledby="zoomment-rss-title">
        <SectionText>
          <SectionTitle id="zoomment-rss-title">{t('RSS_FEED')}</SectionTitle>
          <Muted>{t('RSS_HINT')}</Muted>
        </SectionText>
        <PageLink href={rss} target="_blank" rel="noopener noreferrer" title={rss}>
          {rss}
        </PageLink>
      </Section>

      <Section aria-labelledby="zoomment-disconnect-title">
        <SectionText>
          <SectionTitle id="zoomment-disconnect-title">
            {t('DISCONNECT_SITE')}
          </SectionTitle>
          <Muted>{t('DISCONNECT_HINT')}</Muted>
        </SectionText>
        <ConfirmWithCode
          action="delete-site"
          actionLabel={t('DISCONNECT_SITE')}
          confirmLabel={t('DISCONNECT')}
          email={email}
          perform={disconnectSite}
          onDone={onDisconnected}
        />
      </Section>

      <Section aria-labelledby="zoomment-delete-account-title">
        <SectionText>
          <SectionTitle id="zoomment-delete-account-title">
            {t('DELETE_ACCOUNT')}
          </SectionTitle>
          <Muted>{t('DELETE_ACCOUNT_HINT')}</Muted>
        </SectionText>
        <ConfirmWithCode
          action="delete-account"
          actionLabel={t('DELETE_ACCOUNT')}
          confirmLabel={t('DELETE_ACCOUNT_CONFIRM')}
          email={email}
          perform={deleteAccount}
          onDone={onAccountDeleted}
          danger
        />
      </Section>
    </>
  );
}
