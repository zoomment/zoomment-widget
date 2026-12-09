import { ClientJS } from 'clientjs';

let cached: string | undefined;

// Computing the fingerprint is expensive; do it once per page load.
export const getFingerprint = (): string => {
  if (cached === undefined) {
    try {
      cached = new ClientJS().getFingerprint().toString();
    } catch {
      cached = '';
    }
  }
  return cached;
};
