import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PrimaryButton, SecondaryButton, TextInput, ErrorText, Muted } from '../components/ui/style';
import { connectSite, OwnerSiteResponse } from './api';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import { Section, SectionTitle, TagRow, Notice, Code } from './style';

type Props = {
  domain: string;
  metaTag: string;
  ownedByOther: boolean;
  onConnected: (site: OwnerSiteResponse) => void;
};

/** Claim the current site: add the meta tag to the homepage, then verify. */
export default function ConnectSite({ domain, metaTag, ownedByOther, onConnected }: Props) {
  const { t } = useTranslation();
  const request = useOwnerRequest();
  const mounted = useMounted();
  const tagRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(`https://${domain}/`);
  const [copied, setCopied] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (ownedByOther) {
    return <Notice role="status">{t('OWNED_BY_OTHER')}</Notice>;
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(metaTag);
      setCopied(true);
    } catch {
      // Clipboard API unavailable: select the text so it can be copied manually
      tagRef.current?.focus();
      tagRef.current?.select();
      try {
        setCopied(document.execCommand('copy'));
      } catch {
        setCopied(false);
      }
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setError(null);
    const trimmed = url.trim();
    const result = await request(() => connectSite(trimmed || undefined));
    if (!mounted.current) return;
    setVerifying(false);
    if (result.ok && result.data.connected) onConnected(result.data);
    else if (!result.ok) setError(result.error);
  };

  return (
    <form onSubmit={verify} noValidate>
      <Section>
        <SectionTitle>{t('CONNECT_TITLE')}</SectionTitle>
        <Muted>{t('CONNECT_INTRO')}</Muted>
      </Section>
      <Section>
        <div>
          1. {t('CONNECT_STEP_1_PREFIX')} <Code>&lt;head&gt;</Code> {t('CONNECT_STEP_1_SUFFIX')}
        </div>
        <TagRow>
          <TextInput
            ref={tagRef}
            readOnly
            value={metaTag}
            aria-label={t('META_TAG')}
            onFocus={e => e.currentTarget.select()}
          />
          <SecondaryButton type="button" onClick={copy}>
            {copied ? t('COPIED') : t('COPY')}
          </SecondaryButton>
        </TagRow>
        <span aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>
          {copied ? t('COPIED') : ''}
        </span>
      </Section>
      <Section>
        <div>2. {t('CONNECT_STEP_2')}</div>
        <TagRow>
          <TextInput
            type="url"
            value={url}
            aria-label={t('CONNECT_URL_LABEL')}
            onChange={e => setUrl(e.target.value)}
            disabled={verifying}
          />
          <PrimaryButton type="submit" disabled={verifying}>
            {verifying ? t('VERIFYING') : t('VERIFY')}
          </PrimaryButton>
        </TagRow>
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </Section>
    </form>
  );
}
