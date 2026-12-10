import React, { useState, useLayoutEffect, useEffect, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addComment, IComment } from '../../store/slices/commentsSlice';
import { openSignIn } from '../../store/slices/authSlice';
import { LinkButton } from '../ui/style';
import { getPageUrl } from 'utils/getToken';
import { useAvatar } from '../../hooks/useAvatar';
import { commentPayload, missingGuestField } from './payload';
import Identity from './Identity';
import { Composer, Avatar, Main, Textarea, Post, Below } from './style';

type Props = {
  replyTo?: IComment;
  gravatar?: string | null;
};

/**
 * Composer: avatar, text box and Post. Guests give their name and email (shared with
 * every composer) once they start writing; the main composer also hosts sign-in.
 */
export default function Editor({ replyTo, gravatar = null }: Props) {
  const main = !replyTo;
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const loading = useAppSelector(state => state.comments.addingComment);
  // Signed-in session (code sign-in or legacy magic link). A token issued for another
  // domain is never returned by getToken(), so such visitors post as guests.
  const token = useAppSelector(state => state.auth.token);
  const user = useAppSelector(state => state.auth.user);
  const signInOpen = useAppSelector(state => state.auth.signInOpen);
  const name = useAppSelector(state => state.auth.guestName);
  const email = useAppSelector(state => state.auth.guestEmail);
  const guestPosted = useAppSelector(state => state.auth.guestPosted);

  const [body, setBody] = useState('');
  const textRef = useRef<HTMLTextAreaElement>(null);

  // Grow with the text up to the CSS max-height; then it scrolls
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [body]);
  const [revealed, setRevealed] = useState(false);
  const [invalid, setInvalid] = useState<'name' | 'email' | null>(null);
  const [error, setError] = useState('');
  const [typedEmail, setTypedEmail] = useState(email);
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const guest = !token;
  const avatar = useAvatar(guest ? (main && signInOpen ? typedEmail : email) : user?.email || '', gravatar, guest ? 400 : 0);

  // Update body when replyTo changes
  useEffect(() => {
    setBody(replyTo?.author ? `@${replyTo.author} ` : '');
  }, [replyTo]);

  const parentId = useMemo(() => replyTo?.parentId || replyTo?._id, [replyTo]);

  // Guests see Name/Email once they start writing. Reply composers ask only while the
  // shared identity is incomplete, so filled values are not repeated in every thread.
  const reveal = () => {
    if (!guest) return;
    if (main || missingGuestField(name, email)) setRevealed(true);
  };
  useEffect(() => {
    if (main && signInOpen) setRevealed(true);
  }, [main, signInOpen]);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const trimmedBody = body.trim();
      if (!trimmedBody) return;

      if (guest) {
        const missing = missingGuestField(name, email);
        if (missing) {
          setRevealed(true);
          setInvalid(missing);
          setError(missing === 'name' || !email.trim() ? t('IDENTITY_REQUIRED') : t('INVALID_EMAIL'));
          setTimeout(() => (missing === 'name' ? nameRef : emailRef).current?.focus(), 0);
          return;
        }
      }

      const payload = commentPayload(
        // Never send the magic-link token as part of the page URL
        { body: trimmedBody, pageUrl: getPageUrl(), parentId },
        { token, user, guestName: name, guestEmail: email }
      );

      dispatch(addComment(payload))
        .unwrap()
        .then(() => {
          setBody('');
          setError('');
          setInvalid(null);
        })
        .catch(() => {
          // Error is handled globally by apiClient and shown by NotificationDisplay
        });
    },
    [body, email, name, parentId, dispatch, token, user, guest, t]
  );

  // Cmd/Ctrl + Enter posts
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.key === 'Enter' || e.keyCode === 13) && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      submitRef.current?.click();
    }
  }, []);

  useLayoutEffect(() => {
    const formElement = formRef.current;
    if (!formElement) return;
    formElement.addEventListener('keydown', handleKeyDown);
    return () => formElement.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const post = (
    <>
      {/* After a guest comment: what signing in adds */}
      {main && guest && guestPosted && !signInOpen && (
        <LinkButton type="button" onClick={() => dispatch(openSignIn())}>
          {t('GUEST_HINT')}
        </LinkButton>
      )}
      <Post ref={submitRef} type="submit" disabled={loading} aria-busy={loading || undefined}>
        {t('POST')}
      </Post>
    </>
  );
  // Re-auth for a legacy token runs sign-in in the main composer even when signed in
  const showIdentity = (guest && revealed && !(signInOpen && !main)) || (main && signInOpen);

  return (
    <Composer ref={formRef} onSubmit={handleSubmit} $small={!main} noValidate>
      <Avatar src={avatar} alt="" width={main ? 40 : 32} height={main ? 40 : 32} $small={!main} />
      <Main>
        <Textarea
          ref={textRef}
          rows={main ? 2 : 1}
          $small={!main}
          onChange={e => {
            setBody(e.target.value);
            reveal();
          }}
          onFocus={reveal}
          placeholder={t('COMMENT_PLACEHOLDER')}
          aria-label={t('COMMENT_PLACEHOLDER')}
          disabled={loading}
          value={body}
          required
        />
        {showIdentity ? (
          <Identity
            main={main}
            showGuest={guest}
            invalid={invalid}
            error={error}
            onEdit={() => {
              setInvalid(null);
              setError('');
            }}
            nameRef={nameRef}
            emailRef={emailRef}
            onEmail={setTypedEmail}
          >
            {post}
          </Identity>
        ) : (
          <Below>{post}</Below>
        )}
      </Main>
    </Composer>
  );
}
