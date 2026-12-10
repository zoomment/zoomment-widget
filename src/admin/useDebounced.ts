import { useEffect, useState } from 'react';

/** `value`, updated only after it has stayed the same for `delay` ms */
export const useDebounced = <T>(value: T, delay = 250) => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
};

export const SEARCH_DELAY = 250;
