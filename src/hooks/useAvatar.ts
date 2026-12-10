import { useEffect, useState } from 'react';
import { avatarForEmail, gravatarUrl } from '../utils/gravatar';

/** Gravatar URL for an email, recomputed after typing pauses. */
export const useAvatar = (email: string, placeholder: string | null, delay = 400) => {
  const [url, setUrl] = useState(() => gravatarUrl(null, placeholder));
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      avatarForEmail(email, placeholder).then(next => {
        if (!cancelled) setUrl(next);
      });
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [email, placeholder, delay]);
  return url;
};
