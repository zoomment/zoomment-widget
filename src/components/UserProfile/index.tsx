import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Profile, Logout } from './style';
import { clearToken, getTokenPayload } from 'utils/getToken';

function UserProfile() {
  const { t } = useTranslation();
  const payload = getTokenPayload();

  const onLogout = useCallback(() => {
    clearToken();
    // reload() rather than assigning href: same-URL-with-hash wouldn't reload
    window.location.reload();
  }, []);

  const label = payload?.email || payload?.name;
  if (!label) return null;

  return (
    <Profile>
      {label} (<Logout onClick={onLogout}>{t('LOGOUT')}</Logout>)
    </Profile>
  );
}

export default UserProfile;
