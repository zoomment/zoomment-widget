import { describe, it, expect } from 'vitest';
import {
  sanitizeCode,
  isCompleteCode,
  isValidEmail,
  resendSecondsLeft,
  errorKey,
  signInReducer,
  initialSignInState,
  RESEND_SECONDS
} from '../src/utils/signIn';

describe('code input helpers', () => {
  it('keeps digits only and caps at 6 (paste-friendly)', () => {
    expect(sanitizeCode('123 456')).toBe('123456');
    expect(sanitizeCode('12-34-56-78')).toBe('123456');
    expect(sanitizeCode('ab1c2')).toBe('12');
    expect(sanitizeCode('')).toBe('');
  });

  it('detects a complete code', () => {
    expect(isCompleteCode('123456')).toBe(true);
    expect(isCompleteCode('12345')).toBe(false);
    expect(isCompleteCode('12345a')).toBe(false);
  });

  it('validates emails loosely', () => {
    expect(isValidEmail(' a@b.co ')).toBe(true);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('a b@c.d')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  it('counts down the resend delay', () => {
    expect(resendSecondsLeft(null)).toBe(0);
    expect(resendSecondsLeft(1000, 1000)).toBe(RESEND_SECONDS);
    expect(resendSecondsLeft(1000, 1000 + 29_001)).toBe(1);
    expect(resendSecondsLeft(1000, 1000 + 30_000)).toBe(0);
  });

  it('maps server messages to i18n keys', () => {
    expect(errorKey('Invalid or expired code')).toBe('ERR_INVALID_CODE');
    expect(errorKey('Too many attempts, please request a new code')).toBe('ERR_TOO_MANY_ATTEMPTS');
    expect(errorKey('Too many codes requested, please try again later')).toBe('ERR_TOO_MANY_REQUESTS');
    expect(errorKey('Too many authentication attempts, please try again later')).toBe('ERR_TOO_MANY_REQUESTS');
    expect(errorKey('Please sign in again')).toBe('ERR_SIGN_IN_AGAIN');
    expect(errorKey('Meta tag not found')).toBe('ERR_META_NOT_FOUND');
    expect(errorKey('URL is not allowed')).toBeNull();
    expect(errorKey(null)).toBeNull();
  });
});

describe('sign-in flow reducer', () => {
  it('email -> send -> code -> verify -> fail -> change email', () => {
    let s = initialSignInState('me@x.io');
    expect(s.step).toBe('email');
    s = signInReducer(s, { type: 'send' });
    expect(s.sending).toBe(true);
    s = signInReducer(s, { type: 'sent', at: 5 });
    expect(s).toMatchObject({ step: 'code', sending: false, sentAt: 5, code: '' });
    s = signInReducer(s, { type: 'code', value: '12 34 56' });
    expect(s.code).toBe('123456');
    s = signInReducer(s, { type: 'verify' });
    expect(s.verifying).toBe(true);
    s = signInReducer(s, { type: 'fail', message: 'Invalid or expired code' });
    expect(s).toMatchObject({ verifying: false, error: 'Invalid or expired code', step: 'code' });
    s = signInReducer(s, { type: 'code', value: '1' });
    expect(s.error).toBeNull();
    s = signInReducer(s, { type: 'changeEmail' });
    expect(s).toMatchObject({ step: 'email', code: '', sentAt: null, email: 'me@x.io' });
  });

  it('a failed send stays on the email step', () => {
    let s = signInReducer(initialSignInState(), { type: 'send' });
    s = signInReducer(s, { type: 'fail', message: 'Too many codes requested' });
    expect(s).toMatchObject({ step: 'email', sending: false, error: 'Too many codes requested' });
  });
});
