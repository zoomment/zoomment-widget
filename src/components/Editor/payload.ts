import { isValidEmail } from '../../utils/signIn';
import type { IComment } from '../../store/slices/commentsSlice';

type Identity = {
  token: string;
  user: { email?: string; name?: string } | null;
  guestName: string;
  guestEmail: string;
};

/** The field a guest still has to fill before posting (null = ready). */
export const missingGuestField = (name: string, email: string): 'name' | 'email' | null =>
  !name.trim() ? 'name' : !isValidEmail(email) ? 'email' : null;

/** Comment payload: session identity when signed in, the shared guest identity otherwise. */
export const commentPayload = (
  base: { body: string; pageUrl: string; parentId?: string },
  { token, user, guestName, guestEmail }: Identity
): Partial<IComment> => {
  const payload: Partial<IComment> = { ...base };
  if (token) {
    // The server takes identity from the token: only send what the session provides
    if (user?.email) payload.email = user.email;
    if (user?.name) payload.author = user.name;
  } else {
    payload.email = guestEmail;
    payload.author = guestName;
    // owner field deprecated
    payload.owner = { name: guestName, email: guestEmail } as IComment['owner'];
  }
  return payload;
};
