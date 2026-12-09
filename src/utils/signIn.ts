// Pure helpers for the code sign-in / confirmation flows (kept separate for tests).
export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 30;

/** Keeps digits only (paste-friendly: "123 456", "123-456") and caps the length. */
export const sanitizeCode = (value: string) =>
  String(value || '').replace(/\D/g, '').slice(0, CODE_LENGTH);

export const isCompleteCode = (value: string) => new RegExp(`^\\d{${CODE_LENGTH}}$`).test(value);

export const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim()) && value.trim().length <= 320;

/** Seconds until another code may be requested (0 = now). */
export const resendSecondsLeft = (sentAt: number | null, now: number = Date.now()) =>
  sentAt ? Math.max(0, Math.ceil((sentAt + RESEND_SECONDS * 1000 - now) / 1000)) : 0;

/** Maps known server/client error messages to i18n keys; null = show the message as is. */
export const errorKey = (message: string | null | undefined): string | null => {
  if (!message) return null;
  const rules: [RegExp, string][] = [
    [/^invalid or expired code/i, 'ERR_INVALID_CODE'],
    [/too many attempts, please request a new code/i, 'ERR_TOO_MANY_ATTEMPTS'],
    [/too many (codes|authentication attempts|requests)/i, 'ERR_TOO_MANY_REQUESTS'],
    [/sign in again/i, 'ERR_SIGN_IN_AGAIN'],
    [/^invalid email/i, 'INVALID_EMAIL'],
    [/^confirmation code is required/i, 'INVALID_CODE_FORMAT'],
    [/^meta tag not found/i, 'ERR_META_NOT_FOUND'],
    [/^website already exists/i, 'ERR_SITE_EXISTS'],
    [/^network error/i, 'ERR_NETWORK']
  ];
  const rule = rules.find(([re]) => re.test(message));
  return rule ? rule[1] : null;
};

// ---- Sign-in flow state (used with React.useReducer) ----

export type SignInStep = 'email' | 'code';

export type SignInState = {
  step: SignInStep;
  email: string;
  code: string;
  sending: boolean;
  verifying: boolean;
  error: string | null;
  sentAt: number | null;
};

export type SignInAction =
  | { type: 'email'; value: string }
  | { type: 'code'; value: string }
  | { type: 'send' }
  | { type: 'sent'; at: number }
  | { type: 'verify' }
  | { type: 'fail'; message: string }
  | { type: 'changeEmail' };

export const initialSignInState = (email = ''): SignInState => ({
  step: 'email',
  email,
  code: '',
  sending: false,
  verifying: false,
  error: null,
  sentAt: null
});

export const signInReducer = (state: SignInState, action: SignInAction): SignInState => {
  switch (action.type) {
    case 'email':
      return { ...state, email: action.value, error: null };
    case 'code':
      return { ...state, code: sanitizeCode(action.value), error: null };
    case 'send':
      return { ...state, sending: true, error: null };
    case 'sent':
      return { ...state, step: 'code', sending: false, code: '', sentAt: action.at, error: null };
    case 'verify':
      return { ...state, verifying: true, error: null };
    case 'fail':
      return { ...state, sending: false, verifying: false, error: action.message };
    case 'changeEmail':
      return { ...state, step: 'email', code: '', error: null, sentAt: null, sending: false, verifying: false };
    default:
      return state;
  }
};
