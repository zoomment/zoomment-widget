import { isValidEmail } from './signIn';

const PLACEHOLDER_HASH = '0'.repeat(64);

/** SHA-256 (hex) of the trimmed, lowercased email; null when SubtleCrypto is unavailable. */
export const gravatarHash = async (email: string): Promise<string | null> => {
  const subtle = typeof crypto !== 'undefined' ? crypto.subtle : undefined;
  if (!subtle || typeof TextEncoder === 'undefined') return null;
  try {
    const data = new TextEncoder().encode(email.trim().toLowerCase());
    const digest = await subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
};

/** Avatar URL; without a hash Gravatar serves the placeholder image. */
export const gravatarUrl = (hash: string | null, placeholder?: string | null) =>
  `https://www.gravatar.com/avatar/${hash || PLACEHOLDER_HASH}?d=${encodeURIComponent(
    placeholder || 'monsterid'
  )}&s=64`;

/** Avatar URL for an email (placeholder while it isn't a valid address). */
export const avatarForEmail = async (email: string, placeholder?: string | null) =>
  gravatarUrl(isValidEmail(email) ? await gravatarHash(email) : null, placeholder);
