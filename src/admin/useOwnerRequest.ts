import { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from '../store/hooks';
import { requireReauth } from '../store/slices/authSlice';
import { isReauthError } from '../utils/apiClient';
import { errorKey } from '../utils/signIn';

export type RequestResult<T> = { ok: true; data: T } | { ok: false; error: string };

/**
 * Runs an owner API call. Legacy tokens (403 'Please sign in again') close the panel
 * and open the sign-in form; other errors are returned as localized text.
 */
export const useOwnerRequest = () => {
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  // Stable across language changes so loaders keyed on it don't refetch and reset the panel
  const tRef = useRef(t);
  tRef.current = t;

  return useCallback(
    async <T>(call: () => Promise<T>): Promise<RequestResult<T>> => {
      try {
        return { ok: true, data: await call() };
      } catch (error) {
        const message = error instanceof Error && error.message ? error.message : '';
        if (isReauthError(error)) dispatch(requireReauth(message));
        const key = errorKey(message);
        const translate = tRef.current;
        return {
          ok: false,
          error: key ? translate(key) : message || translate('ERR_GENERIC')
        };
      }
    },
    [dispatch]
  );
};

/** false after unmount: skip state updates of late responses */
export const useMounted = () => {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return mounted;
};
