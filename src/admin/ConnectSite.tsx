import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PrimaryButton,
  SecondaryButton,
  TextInput,
  ErrorText,
  Muted
} from '../components/ui/style';
import { connectSite, OwnerSiteResponse } from './api';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import {
  Section,
  Step,
  StepTitle,
  TagRow,
  TagInput,
  Notice,
  Code,
  VisuallyHidden
} from './style';

type Props = {
  domain: string;
  metaTag: string;
  ownedByOther: boolean;
  onConnected: (site: OwnerSiteResponse) => void;
};

/** Claim the current site: add the meta tag to the homepage, then verify. */
export default function ConnectSite({
  domain,
  metaTag,
  ownedByOther,
  onConnected
}: Props) {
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
      <Notice>
        <Muted>{t('CONNECT_INTRO')}</Muted>
      </Notice>
      <Section>
        <Step>
          <StepTitle>
            <b>1</b>
            <span>
              {t('CONNECT_STEP_1_PREFIX')} <Code>&lt;head&gt;</Code>{' '}
              {t('CONNECT_STEP_1_SUFFIX')}
            </span>
          </StepTitle>
          <TagRow>
            <TagInput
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
          <VisuallyHidden aria-live="polite">{copied ? t('COPIED') : ''}</VisuallyHidden>
        </Step>
      </Section>
      <Section>
        <Step>
          <StepTitle>
            <b>2</b>
            <span>{t('CONNECT_STEP_2')}</span>
          </StepTitle>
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
        </Step>
      </Section>
    </form>
  );
}
