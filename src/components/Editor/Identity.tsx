import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { closeSignIn, completeSignIn, editGuest, openSignIn } from '../../store/slices/authSlice';
import { requestLoginCode, verifyLoginCode } from '../../utils/authApi';
import { CACHE_KEYS, cacheSet } from '../../utils/storage';
import {
  errorKey,
  initialSignInState,
  isCompleteCode,
  isValidEmail,
  resendSecondsLeft,
  signInReducer
} from '../../utils/signIn';
import CodeInput from '../CodeInput';
import { ErrorText, LinkButton, PrimaryButton, QuietButton } from '../ui/style';
import { focusById } from '../OwnerPanelHost';
import { SIGN_IN_TOGGLE_ID } from '../TopBar';
import { IdentityBox, Below, Fields, Field, SentTo, Notice, Hint, Links } from './style';

export const ACCOUNT_EMAIL_ID = 'zoomment-account-email';

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Something went wrong!';

type Props = {
  /** The main composer hosts sign-in; reply composers only collect name and email */
  main: boolean;
  /** Name/email inputs (guests); false when only sign-in is shown (re-auth) */
  showGuest: boolean;
  invalid: 'name' | 'email' | null;
  error: string;
  onEdit: () => void;
  nameRef: React.RefObject<HTMLInputElement | null>;
  emailRef: React.RefObject<HTMLInputElement | null>;
  /** Email currently typed (drives the composer avatar) */
  onEmail?: (email: string) => void;
  /** The Post button: shown at the end of the row outside sign-in mode */
  children: React.ReactNode;
};

/**
 * The composer's identity row: Name, Email and "or sign in" for guests. Sign-in turns the
 * same email field into the code flow (email -> code) in place.
 */
export default function Identity({ main, showGuest, invalid, error, onEdit, nameRef, emailRef, onEmail, children }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const signInOpen = useAppSelector(state => main && state.auth.signInOpen);
  const signInRequest = useAppSelector(state => state.auth.signInRequest);
  const notice = useAppSelector(state => state.auth.signInNotice);
  const guestName = useAppSelector(state => state.auth.guestName);
  const guestEmail = useAppSelector(state => state.auth.guestEmail);
  // Re-auth (legacy token): the current account's email instead of the guest one
  const sessionEmail = useAppSelector(state => (state.auth.token ? state.auth.user?.email : undefined));

  const [state, send] = useReducer(signInReducer, sessionEmail || guestEmail, initialSignInState);
  const [now, setNow] = useState(() => Date.now());
  const codeRef = useRef<HTMLInputElement>(null);
  const autoSubmitted = useRef('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const email = signInOpen ? state.email : guestEmail;
  const secondsLeft = resendSecondsLeft(state.sentAt, now);

  useEffect(() => {
    onEmail?.(email);
  }, [email, onEmail]);

  // Every "Sign in" request starts from the email step with the current email, focused
  const opened = useRef(false);
  useEffect(() => {
    if (!signInOpen) {
      opened.current = false;
      return;
    }
    if (!opened.current) {
      send({ type: 'changeEmail' });
      send({ type: 'email', value: sessionEmail || guestEmail });
      opened.current = true;
    }
    setTimeout(() => {
      emailRef.current?.focus();
      emailRef.current?.scrollIntoView?.({ block: 'nearest' });
    }, 0);
  }, [signInOpen, signInRequest]);

  // Resend countdown
  useEffect(() => {
    if (!state.sentAt || secondsLeft <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [state.sentAt, secondsLeft]);

  // Focus the active field when the step changes
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    if (signInOpen) (state.step === 'code' ? codeRef : emailRef).current?.focus();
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
    } catch (e) {
      if (mounted.current) send({ type: 'fail', message: errorMessage(e) });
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
      } catch (e) {
        if (mounted.current) send({ type: 'fail', message: errorMessage(e) });
      }
    },
    [dispatch, state.email, t]
  );

  // Submit automatically once all digits are in (typed, pasted or autofilled)
  useEffect(() => {
    if (!signInOpen || state.step !== 'code' || state.verifying || !isCompleteCode(state.code)) return;
    if (autoSubmitted.current === state.code) return;
    autoSubmitted.current = state.code;
    verify(state.code);
  }, [signInOpen, state.step, state.code, state.verifying, verify]);

  const cancel = () => {
    dispatch(closeSignIn());
    send({ type: 'changeEmail' });
    focusById(SIGN_IN_TOGGLE_ID);
  };

  const onEmailChange = (value: string) => {
    onEdit();
    if (signInOpen) send({ type: 'email', value });
    // A re-auth email belongs to the session, not to the guest identity
    if (!sessionEmail) dispatch(editGuest({ email: value }));
  };

  // Enter inside the sign-in fields runs the sign-in step, never posts the comment
  const onSignInEnter = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (state.step === 'email') sendCode();
    else {
      autoSubmitted.current = state.code;
      verify(state.code);
    }
  };

  const busy = state.sending || state.verifying;
  const codeStep = signInOpen && state.step === 'code';
  const shownError = signInOpen ? localize(state.error) : error;

  return (
    <IdentityBox
      role={signInOpen ? 'group' : undefined}
      aria-label={signInOpen ? t('SIGN_IN_TITLE') : undefined}
      onKeyDown={e => {
        if (e.key === 'Escape' && signInOpen) {
          e.stopPropagation();
          cancel();
        }
      }}
    >
      {signInOpen && notice && <Notice role="status">{localize(notice)}</Notice>}
      <Below>
        {codeStep ? (
          <Fields>
            <SentTo role="status">
              {t('CODE_SENT_TO_PREFIX')} <strong>{state.email.trim()}</strong>
            </SentTo>
            <span onKeyDown={onSignInEnter}>
              <CodeInput
                ref={codeRef}
                value={state.code}
                label={t('CODE_LABEL')}
                invalid={!!state.error}
                disabled={state.verifying}
                onChange={value => send({ type: 'code', value })}
              />
            </span>
            <PrimaryButton
              type="button"
              disabled={busy}
              onClick={() => {
                autoSubmitted.current = state.code;
                verify(state.code);
              }}
            >
              {state.verifying ? t('VERIFYING') : t('VERIFY')}
            </PrimaryButton>
            <QuietButton type="button" onClick={cancel}>
              {t('CANCEL')}
            </QuietButton>
          </Fields>
        ) : (
          (showGuest || signInOpen) && (
            <Fields>
              {!signInOpen && (
                <Field
                  ref={nameRef}
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder={t('USERNAME')}
                  aria-label={t('USERNAME')}
                  aria-invalid={invalid === 'name' || undefined}
                  value={guestName}
                  onChange={e => {
                    onEdit();
                    dispatch(editGuest({ name: e.target.value }));
                  }}
                />
              )}
              <Field
                ref={emailRef}
                id={main ? ACCOUNT_EMAIL_ID : undefined}
                type="email"
                name="email"
                autoComplete="email"
                placeholder={signInOpen ? t('EMAIL_ADDRESS') : t('EMAIL')}
                aria-label={signInOpen ? t('EMAIL_ADDRESS') : t('EMAIL')}
                aria-invalid={(!signInOpen && invalid === 'email') || (signInOpen && !!state.error) || undefined}
                value={email}
                disabled={busy}
                onKeyDown={signInOpen ? onSignInEnter : undefined}
                onChange={e => onEmailChange(e.target.value)}
              />
              {!signInOpen && main && (
                <LinkButton type="button" onClick={() => dispatch(openSignIn())}>
                  {t('OR_SIGN_IN')}
                </LinkButton>
              )}
              {signInOpen && (
                <>
                  <PrimaryButton type="button" onClick={sendCode} disabled={busy}>
                    {state.sending ? t('SENDING') : t('SEND_CODE')}
                  </PrimaryButton>
                  <QuietButton type="button" onClick={cancel}>
                    {t('CANCEL')}
                  </QuietButton>
                </>
              )}
            </Fields>
          )
        )}
        {!signInOpen && children}
      </Below>

      {signInOpen && !codeStep && <Hint>{t('SIGN_IN_HINT')}</Hint>}
      {shownError && <ErrorText role="alert">{shownError}</ErrorText>}
      {codeStep && (
        <Links>
          <LinkButton type="button" onClick={sendCode} disabled={busy || secondsLeft > 0}>
            {secondsLeft > 0 ? t('RESEND_IN', { seconds: secondsLeft }) : t('RESEND_CODE')}
          </LinkButton>
          <LinkButton type="button" onClick={() => send({ type: 'changeEmail' })} disabled={busy}>
            {t('USE_DIFFERENT_EMAIL')}
          </LinkButton>
        </Links>
      )}
    </IdentityBox>
  );
}
