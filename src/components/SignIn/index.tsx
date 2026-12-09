import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { closeSignIn, completeSignIn } from '../../store/slices/authSlice';
import { requestLoginCode, verifyLoginCode } from '../../utils/authApi';
import { CACHE_KEYS, cacheGet, cacheSet } from '../../utils/storage';
import {
  errorKey,
  initialSignInState,
  isCompleteCode,
  isValidEmail,
  resendSecondsLeft,
  signInReducer
} from '../../utils/signIn';
import CodeInput from '../CodeInput';
import {
  PrimaryButton,
  SecondaryButton,
  LinkButton,
  TextInput,
  ErrorText,
  Muted,
  Row
} from '../ui/style';
import { Panel, Title, Notice, EmailRow, Strong } from './style';

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Something went wrong!';

/** Sign in with a 6-digit code emailed for this page's domain. */
export default function SignIn() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const notice = useAppSelector(state => state.auth.signInNotice);
  // Re-auth (legacy token): the current account's email; otherwise the cached guest email
  const sessionEmail = useAppSelector(state => state.auth.user?.email);
  const [state, send] = useReducer(
    signInReducer,
    sessionEmail || cacheGet(CACHE_KEYS.EMAIL),
    initialSignInState
  );
  const [now, setNow] = useState(() => Date.now());
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const autoSubmitted = useRef('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const secondsLeft = resendSecondsLeft(state.sentAt, now);

  // Resend countdown
  useEffect(() => {
    if (!state.sentAt || secondsLeft <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [state.sentAt, secondsLeft]);

  // Focus the active field when the step changes
  useEffect(() => {
    (state.step === 'code' ? codeRef : emailRef).current?.focus();
  }, [state.step]);

  const localize = (message: string | null) => {
    const key = errorKey(message);
    return key ? t(key) : message;
  };

  const sendCode = useCallback(async () => {
    if (!isValidEmail(state.email)) {
      send({ type: 'fail', message: t('INVALID_EMAIL') });
      return;
    }
    send({ type: 'send' });
    try {
      await requestLoginCode(state.email);
      if (!mounted.current) return;
      const at = Date.now();
      setNow(at);
      autoSubmitted.current = '';
      send({ type: 'sent', at });
    } catch (error) {
      if (mounted.current) send({ type: 'fail', message: errorMessage(error) });
    }
  }, [state.email, t]);

  const verify = useCallback(
    async (code: string) => {
      if (!isCompleteCode(code)) {
        send({ type: 'fail', message: t('INVALID_CODE_FORMAT') });
        return;
      }
      send({ type: 'verify' });
      try {
        const result = await verifyLoginCode(state.email, code);
        if (!result?.token) throw new Error('Something went wrong!');
        cacheSet(CACHE_KEYS.EMAIL, state.email.trim());
        await dispatch(completeSignIn(result));
      } catch (error) {
        if (mounted.current) send({ type: 'fail', message: errorMessage(error) });
      }
    },
    [dispatch, state.email, t]
  );

  // Submit automatically once all digits are in (typed, pasted or autofilled)
  useEffect(() => {
    if (state.step !== 'code' || state.verifying || !isCompleteCode(state.code)) return;
    if (autoSubmitted.current === state.code) return;
    autoSubmitted.current = state.code;
    verify(state.code);
  }, [state.step, state.code, state.verifying, verify]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (state.step === 'email') {
      sendCode();
    } else {
      autoSubmitted.current = state.code;
      verify(state.code);
    }
  };

  const busy = state.sending || state.verifying;
  const error = localize(state.error);

  return (
    <Panel onSubmit={onSubmit} aria-labelledby="zoomment-signin-title" noValidate>
      <Title id="zoomment-signin-title">{t('SIGN_IN_TITLE')}</Title>
      {notice && <Notice role="status">{localize(notice)}</Notice>}

      {state.step === 'email' ? (
        <>
          <Muted>{t('SIGN_IN_HINT')}</Muted>
          <EmailRow>
            <TextInput
              ref={emailRef}
              type="email"
              name="email"
              autoComplete="email"
              placeholder={t('EMAIL_ADDRESS')}
              aria-label={t('EMAIL_ADDRESS')}
              value={state.email}
              disabled={busy}
              onChange={e => send({ type: 'email', value: e.target.value })}
            />
            <PrimaryButton type="submit" disabled={busy}>
              {state.sending ? t('SENDING') : t('SEND_CODE')}
            </PrimaryButton>
          </EmailRow>
        </>
      ) : (
        <>
          <Muted role="status">
            {t('CODE_SENT_TO_PREFIX')} <Strong>{state.email.trim()}</Strong>
          </Muted>
          <Row>
            <CodeInput
              ref={codeRef}
              value={state.code}
              label={t('CODE_LABEL')}
              invalid={!!state.error}
              disabled={state.verifying}
              onChange={value => send({ type: 'code', value })}
            />
            <PrimaryButton type="submit" disabled={busy}>
              {state.verifying ? t('VERIFYING') : t('VERIFY')}
            </PrimaryButton>
          </Row>
        </>
      )}

      {error && <ErrorText role="alert">{error}</ErrorText>}

      <Row>
        {state.step === 'code' && (
          <>
            <LinkButton type="button" onClick={sendCode} disabled={busy || secondsLeft > 0}>
              {secondsLeft > 0 ? t('RESEND_IN', { seconds: secondsLeft }) : t('RESEND_CODE')}
            </LinkButton>
            <LinkButton type="button" onClick={() => send({ type: 'changeEmail' })} disabled={busy}>
              {t('USE_DIFFERENT_EMAIL')}
            </LinkButton>
          </>
        )}
        <SecondaryButton
          type="button"
          onClick={() => dispatch(closeSignIn())}
          style={{ marginInlineStart: 'auto' }}
        >
          {t('CANCEL')}
        </SecondaryButton>
      </Row>
    </Panel>
  );
}
