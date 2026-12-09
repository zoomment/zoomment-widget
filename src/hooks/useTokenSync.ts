import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setToken } from '../store/slices/requestsSlice';
import { syncTokenToCookie } from '../utils/tokenManager';
import { getToken } from '../utils/getToken';

export const useTokenSync = () => {
  const dispatch = useAppDispatch();
  const reduxToken = useAppSelector((state) => state.requests.token);

  useEffect(() => {
    const currentToken = getToken();
    if (currentToken && currentToken !== reduxToken) {
      dispatch(setToken(syncTokenToCookie()));
    }
  }, [reduxToken, dispatch]);
};
