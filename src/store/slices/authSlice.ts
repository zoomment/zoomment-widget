import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { clearToken, decodeToken, getToken, isScopedToken, TokenPayload } from '../../utils/getToken';
import { saveToken } from '../../utils/tokenManager';
import { isApiError } from '../../utils/apiClient';
import { AuthUser, getMe, getOwnerSite } from '../../utils/authApi';
import { CACHE_KEYS, cacheGet, cacheSet } from '../../utils/storage';
import { setToken } from './requestsSlice';
import { getComments, SortOrder } from './commentsSlice';

export type AuthStatus = 'guest' | 'loading' | 'authenticated';

export type SiteStatus = { connected: boolean; ownedByOther: boolean };

export interface AuthState {
  token: string;
  payload: TokenPayload | null;
  user: AuthUser | null;
  isOwner: boolean;
  /** Token is domain-scoped (legacy tokens can comment but not use the owner API) */
  scoped: boolean;
  status: AuthStatus;
  /** GET /owner/site result for signed-in non-owners (null = not fetched) */
  site: SiteStatus | null;
  signInOpen: boolean;
  /** Message shown above the sign-in form (e.g. 'Please sign in again') */
  signInNotice: string | null;
  ownerPanelOpen: boolean;
  /** A guest posted a comment in this session: show the "sign in to verify" hint */
  guestPosted: boolean;
  /** Guest identity shared by the account bar and every editor (cached in localStorage) */
  guestName: string;
  guestEmail: string;
  /** Bumped by every "Sign in" request so the composer can focus its email field again */
  signInRequest: number;
}

const userFromPayload = (payload: TokenPayload | null): AuthUser | null =>
  payload
    ? {
        id: String(payload.id),
        email: typeof payload.email === 'string' ? payload.email : '',
        name: typeof payload.name === 'string' ? payload.name : undefined,
        role: typeof payload.role === 'number' ? payload.role : Number(payload.role) || undefined
      }
    : null;

const guestState = (): AuthState => ({
  token: '',
  payload: null,
  user: null,
  isOwner: false,
  scoped: false,
  status: 'guest',
  site: null,
  signInOpen: false,
  signInNotice: null,
  ownerPanelOpen: false,
  guestPosted: false,
  guestName: cacheGet(CACHE_KEYS.NAME),
  guestEmail: cacheGet(CACHE_KEYS.EMAIL),
  signInRequest: 0
});

/** State for a token (signed in, user details still to be confirmed by /users/me). */
export const stateForToken = (token: string): AuthState => {
  const payload = token ? decodeToken(token) : null;
  if (!payload) return guestState();
  return {
    ...guestState(),
    token,
    payload,
    user: userFromPayload(payload),
    scoped: isScopedToken(payload),
    status: 'loading'
  };
};

const initialAuthState = (): AuthState => {
  try {
    return stateForToken(getToken());
  } catch {
    return guestState();
  }
};

/** GET /users/me for the current token. Rejects with { invalid: true } for a dead token. */
export const loadUser = createAsyncThunk(
  'auth/loadUser',
  async (_: void, { getState, rejectWithValue }) => {
    const token = (getState() as { auth: AuthState }).auth.token;
    try {
      const me = await getMe();
      return { token, me };
    } catch (error) {
      // 401/403: bad signature, expired or deleted user -> sign out
      const invalid = isApiError(error) && (error.status === 401 || error.status === 403);
      if (invalid && getToken() === token) clearToken();
      return rejectWithValue({ token, invalid });
    }
  }
);

/** Lazily checks whether this site is connected (for the "Own this site?" link). */
export const fetchSiteStatus = createAsyncThunk('auth/fetchSiteStatus', async () => {
  const data = await getOwnerSite();
  return data.connected
    ? { connected: true, ownedByOther: false }
    : { connected: false, ownedByOther: !!data.ownedByOther };
});

const refreshComments = (dispatch: any, getState: () => unknown) => {
  const sort = ((getState() as { comments?: { sort?: SortOrder } }).comments?.sort || 'desc') as SortOrder;
  dispatch(getComments(sort));
};

/** Stores the token from /auth/verify and updates the session without a reload. */
export const completeSignIn = createAsyncThunk(
  'auth/completeSignIn',
  async (
    data: { token: string; user: AuthUser; isOwner: boolean },
    { dispatch, getState }
  ) => {
    saveToken(data.token);
    dispatch(setToken(data.token));
    dispatch(signedIn(data));
    // Comments' isOwn/isVerified flags depend on the user
    refreshComments(dispatch, getState);
    const auth = (getState() as { auth: AuthState }).auth;
    if (auth.scoped && !auth.isOwner) dispatch(fetchSiteStatus());
  }
);

/** Clears the cookie and the session state (no page reload). */
export const logout = createAsyncThunk('auth/logout', async (_: void, { dispatch, getState }) => {
  clearToken();
  dispatch(setToken(''));
  dispatch(loggedOut());
  refreshComments(dispatch, getState);
});

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    signedIn: (state, action: PayloadAction<{ token: string; user: AuthUser; isOwner: boolean }>) => {
      const { token, user, isOwner } = action.payload;
      const next = stateForToken(token);
      return {
        ...next,
        status: 'authenticated',
        user: { ...(next.user || {}), ...user },
        isOwner: !!isOwner && next.scoped,
        guestPosted: false
      };
    },
    loggedOut: () => guestState(),
    guestChanged: (state, action: PayloadAction<{ name?: string; email?: string }>) => {
      if (action.payload.name !== undefined) state.guestName = action.payload.name;
      if (action.payload.email !== undefined) state.guestEmail = action.payload.email;
    },
    openSignIn: (state, action: PayloadAction<string | undefined>) => {
      state.signInOpen = true;
      state.signInNotice = action.payload || null;
      state.signInRequest += 1;
    },
    closeSignIn: state => {
      state.signInOpen = false;
      state.signInNotice = null;
    },
    /** Owner API refused a legacy token: close the panel and ask to sign in again. */
    requireReauth: (state, action: PayloadAction<string>) => {
      state.ownerPanelOpen = false;
      state.signInOpen = true;
      state.signInNotice = action.payload;
      state.signInRequest += 1;
    },
    openOwnerPanel: state => {
      state.ownerPanelOpen = true;
    },
    closeOwnerPanel: state => {
      state.ownerPanelOpen = false;
    },
    /** Site connected (true) or disconnected (false) from the owner panel. */
    setOwner: (state, action: PayloadAction<boolean>) => {
      state.isOwner = action.payload;
      state.site = { connected: action.payload, ownedByOther: false };
    },
    setSiteStatus: (state, action: PayloadAction<SiteStatus>) => {
      state.site = action.payload;
      if (action.payload.connected === false) state.isOwner = false;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(loadUser.fulfilled, (state, action) => {
        if (action.payload.token !== state.token) return;
        const { me } = action.payload;
        state.status = 'authenticated';
        state.user = {
          id: String(me.id),
          email: me.email,
          name: me.name || undefined,
          role: typeof me.role === 'number' ? me.role : undefined
        };
        state.scoped = !!me.domain;
        state.isOwner = !!me.isOwner && !!me.domain;
      })
      .addCase(loadUser.rejected, (state, action) => {
        const value = action.payload as { token: string; invalid: boolean } | undefined;
        if (!value || value.token !== state.token) return;
        if (value.invalid) {
          return { ...guestState(), guestPosted: state.guestPosted };
        }
        // Network/server error: keep the token identity, owner features stay hidden
        state.status = 'authenticated';
      })
      .addCase(fetchSiteStatus.fulfilled, (state, action) => {
        state.site = action.payload;
        if (action.payload.connected) state.isOwner = true;
      })
      // Matched by type (not addComment.fulfilled) so this slice doesn't need
      // commentsSlice at module evaluation time (apiClient <-> store import cycle)
      .addMatcher(
        action => action.type === 'comments/addComment/fulfilled',
        state => {
          if (!state.token) state.guestPosted = true;
        }
      );
  }
});

/** Updates the shared guest identity and caches it for the next visit. */
export const editGuest =
  (patch: { name?: string; email?: string }) => (dispatch: (action: unknown) => unknown) => {
    if (patch.name !== undefined) cacheSet(CACHE_KEYS.NAME, patch.name);
    if (patch.email !== undefined) cacheSet(CACHE_KEYS.EMAIL, patch.email);
    dispatch(guestChanged(patch));
  };

export const {
  guestChanged,
  signedIn,
  loggedOut,
  openSignIn,
  closeSignIn,
  requireReauth,
  openOwnerPanel,
  closeOwnerPanel,
  setOwner,
  setSiteStatus
} = authSlice.actions;
export default authSlice.reducer;
