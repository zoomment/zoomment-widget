import React, { useEffect, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CodeInput from '../components/CodeInput';
import {
  DangerButton,
  SecondaryButton,
  LinkButton,
  ErrorText,
  Muted,
  Row
} from '../components/ui/style';
import {
  initialSignInState,
  isCompleteCode,
  resendSecondsLeft,
  signInReducer
} from '../utils/signIn';
import { requestConfirmCode } from './api';
import type { ConfirmAction } from '../utils/authApi';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import { ConfirmBox, DangerOutline } from './style';

type Props = {
  /** The action the emailed code confirms (and the only one it can confirm) */
  action: ConfirmAction;
  /** Button that starts the flow */
  actionLabel: string;
  /** Final confirm button */
  confirmLabel: string;
  email?: string;
  perform: (code: string) => Promise<unknown>;
  onDone: () => void;
  /** Irreversible action: the starting button reads as dangerous */
  danger?: boolean;
};

/**
 * Dangerous action guarded by an emailed code:
 * action button -> code sent -> enter code -> confirm.
 */
export default function ConfirmWithCode({
  action,
  actionLabel,
  confirmLabel,
  email,
  perform,
  onDone,
  danger
}: Props) {
  const { t } = useTranslation();
  const request = useOwnerRequest();
  const mounted = useMounted();
  // Reuses the sign-in flow state: step 'email' = idle, 'code' = waiting for the code
  const [state, send] = useReducer(signInReducer, '', initialSignInState);
  const [now, setNow] = useState(() => Date.now());
  const codeRef = useRef<HTMLInputElement>(null);
  const secondsLeft = resendSecondsLeft(state.sentAt, now);

  useEffect(() => {
    if (!state.sentAt || secondsLeft <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [state.sentAt, secondsLeft]);

  useEffect(() => {
    if (state.step === 'code') codeRef.current?.focus();
  }, [state.step]);

  const sendCode = async () => {
    send({ type: 'send' });
    const result = await request(() => requestConfirmCode(action));
    if (!mounted.current) return;
    if (result.ok) {
      const at = Date.now();
      setNow(at);
      send({ type: 'sent', at });
    } else {
      send({ type: 'fail', message: result.error });
    }
  };

  const confirm = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!isCompleteCode(state.code)) {
      send({ type: 'fail', message: t('INVALID_CODE_FORMAT') });
      return;
    }
    send({ type: 'verify' });
    const result = await request(() => perform(state.code));
    if (!mounted.current) return;
    if (result.ok) {
      onDone();
    } else {
      send({ type: 'fail', message: result.error });
    }
  };

  const busy = state.sending || state.verifying;
  const StartButton = danger ? DangerOutline : SecondaryButton;

  if (state.step === 'email') {
    return (
      <>
        <Row>
          <StartButton type="button" onClick={sendCode} disabled={busy}>
            {state.sending ? t('SENDING') : actionLabel}
          </StartButton>
        </Row>
        {state.error && <ErrorText role="alert">{state.error}</ErrorText>}
      </>
    );
  }

  return (
    <ConfirmBox as="form" onSubmit={confirm} noValidate>
      <Muted role="status" style={{ width: '100%' }}>
        {email ? t('CONFIRM_CODE_SENT', { email }) : t('CONFIRM_CODE_SENT_SHORT')}
      </Muted>
      <CodeInput
        ref={codeRef}
        value={state.code}
        label={t('CODE_LABEL')}
        invalid={!!state.error}
        disabled={state.verifying}
        onChange={value => send({ type: 'code', value })}
      />
      <DangerButton type="submit" disabled={busy}>
        {state.verifying ? t('LOADING') : confirmLabel}
      </DangerButton>
      <SecondaryButton
        type="button"
        onClick={() => send({ type: 'changeEmail' })}
        disabled={busy}
      >
        {t('CANCEL')}
      </SecondaryButton>
      <LinkButton type="button" onClick={sendCode} disabled={busy || secondsLeft > 0}>
        {secondsLeft > 0 ? t('RESEND_IN', { seconds: secondsLeft }) : t('RESEND_CODE')}
      </LinkButton>
      {state.error && (
        <ErrorText role="alert" style={{ width: '100%' }}>
          {state.error}
        </ErrorText>
      )}
    </ConfirmBox>
  );
}
