import { describe, it, expect, beforeEach } from 'vitest';
// Load the store first, like the widget entry does (apiClient <-> store import cycle)
import { store } from '../src/store';
import reducer, {
  AuthState,
  stateForToken,
  signedIn,
  loggedOut,
  openSignIn,
  closeSignIn,
  requireReauth,
  openOwnerPanel,
  setOwner,
  setSiteStatus,
  loadUser,
  fetchSiteStatus
} from '../src/store/slices/authSlice';
import { addComment, IComment } from '../src/store/slices/commentsSlice';
import { makeToken, future, clearCookies } from './helpers';

const scoped = () => makeToken({ id: 'u1', email: 'a@b.co', name: 'Ann', role: 1, domain: 'localhost', exp: future() });
const legacy = () => makeToken({ id: 'u1', email: 'a@b.co', exp: future() });
const user = { id: 'u1', email: 'a@b.co', name: 'Ann', role: 1 };

describe('auth slice', () => {
  beforeEach(() => {
    clearCookies();
    window.history.replaceState(null, '', '/page');
  });

  it('starts as guest without a token', () => {
    const state = reducer(undefined, { type: 'init' });
    expect(state).toMatchObject({ token: '', status: 'guest', user: null, isOwner: false });
  });

  it('stateForToken derives a provisional session from the token payload', () => {
    const s = stateForToken(scoped());
    expect(s).toMatchObject({ status: 'loading', scoped: true, user: { id: 'u1', email: 'a@b.co', name: 'Ann', role: 1 } });
    expect(stateForToken(legacy()).scoped).toBe(false);
    expect(stateForToken('garbage').status).toBe('guest');
  });

  it('signedIn stores the session and closes the sign-in form', () => {
    let s = reducer(undefined, openSignIn('Please sign in again'));
    expect(s).toMatchObject({ signInOpen: true, signInNotice: 'Please sign in again' });
    const token = scoped();
    s = reducer(s, signedIn({ token, user, isOwner: true }));
    expect(s).toMatchObject({ token, status: 'authenticated', isOwner: true, scoped: true, signInOpen: false, signInNotice: null });
  });

  it('isOwner is never set for a legacy (unscoped) token', () => {
    const s = reducer(undefined, signedIn({ token: legacy(), user, isOwner: true }));
    expect(s.isOwner).toBe(false);
  });

  it('loggedOut resets to guest', () => {
    let s = reducer(undefined, signedIn({ token: scoped(), user, isOwner: true }));
    s = reducer(s, openOwnerPanel());
    s = reducer(s, loggedOut());
    expect(s).toMatchObject({ token: '', status: 'guest', isOwner: false, ownerPanelOpen: false, user: null });
  });

  it('requireReauth closes the owner panel and opens sign-in with the message', () => {
    let s = reducer(stateForToken(legacy()), openOwnerPanel());
    s = reducer(s, requireReauth('Please sign in again'));
    expect(s).toMatchObject({ ownerPanelOpen: false, signInOpen: true, signInNotice: 'Please sign in again' });
    expect(reducer(s, closeSignIn())).toMatchObject({ signInOpen: false, signInNotice: null });
  });

  it('loadUser.fulfilled applies /users/me (legacy: domain null -> not owner, not scoped)', () => {
    const token = legacy();
    let s = stateForToken(token);
    s = reducer(s, loadUser.fulfilled({ token, me: { ...user, domain: null, isOwner: true } }, 'r1'));
    expect(s).toMatchObject({ status: 'authenticated', scoped: false, isOwner: false });

    const t2 = scoped();
    s = reducer(stateForToken(t2), loadUser.fulfilled({ token: t2, me: { ...user, name: 'New', domain: 'localhost', isOwner: true } }, 'r2'));
    expect(s).toMatchObject({ status: 'authenticated', scoped: true, isOwner: true, user: { name: 'New' } });
  });

  it('loadUser ignores results for a token that was replaced meanwhile', () => {
    const old = legacy();
    const s = reducer(stateForToken(scoped()), loadUser.rejected(null, 'r1', undefined, { token: old, invalid: true }));
    expect(s.status).toBe('loading');
    expect(s.token).not.toBe(old);
  });

  it('loadUser rejected: invalid token -> guest; network error -> keep session', () => {
    const token = scoped();
    const invalid = reducer(stateForToken(token), loadUser.rejected(null, 'r1', undefined, { token, invalid: true }));
    expect(invalid).toMatchObject({ status: 'guest', token: '' });
    const offline = reducer(stateForToken(token), loadUser.rejected(null, 'r1', undefined, { token, invalid: false }));
    expect(offline).toMatchObject({ status: 'authenticated', token, isOwner: false });
  });

  it('site status: unclaimed / connected / disconnected', () => {
    let s = reducer(undefined, signedIn({ token: scoped(), user, isOwner: false }));
    s = reducer(s, fetchSiteStatus.fulfilled({ connected: false, ownedByOther: false }, 'r'));
    expect(s.site).toEqual({ connected: false, ownedByOther: false });
    s = reducer(s, setOwner(true));
    expect(s).toMatchObject({ isOwner: true, site: { connected: true } });
    s = reducer(s, setSiteStatus({ connected: false, ownedByOther: false }));
    expect(s.isOwner).toBe(false);
  });

  it('flags guestPosted only for guest comments', () => {
    const comment = { _id: 'c1', body: 'x' } as IComment;
    const guest = reducer(undefined, addComment.fulfilled(comment, 'a', {}));
    expect(guest.guestPosted).toBe(true);
    const member = reducer(stateForToken(scoped()), addComment.fulfilled(comment, 'a', {}));
    expect(member.guestPosted).toBe(false);
  });
});

describe('store integration', () => {
  it('registers the auth slice', () => {
    expect((store.getState() as { auth: AuthState }).auth.status).toBeDefined();
  });
});
