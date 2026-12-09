import React, { useState, useLayoutEffect, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addComment } from '../../store/slices/commentsSlice';
import { IComment } from '../../store/slices/commentsSlice';
import { Container, Textarea, Button, Footer, Input, Form } from './style';
import { Profile } from 'components/UserProfile/style';
import { useTranslation } from 'react-i18next';
import { getPageUrl } from 'utils/getToken';
import { CACHE_KEYS, cacheGet, cacheSet } from 'utils/storage';

type Props = {
  replyTo?: IComment;
};

export default function Editor({ replyTo }: Props) {
  const [body, setBody] = useState('');
  const [name, setName] = useState(() => cacheGet(CACHE_KEYS.NAME));
  const [email, setEmail] = useState(() => cacheGet(CACHE_KEYS.EMAIL));
  
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.comments.addingComment);
  
  // Signed-in session (code sign-in or legacy magic link). A token issued for another
  // domain is never returned by getToken(), so such visitors post as guests.
  const token = useAppSelector((state) => state.auth.token);
  const user = useAppSelector((state) => state.auth.user);

  // Update body when replyTo changes
  useEffect(() => {
    if (replyTo?.author) {
      setBody(`@${replyTo.author} `);
    } else {
      setBody('');
    }
  }, [replyTo]);

  // Calculate parentId once
  const parentId = useMemo(() => {
    return replyTo?.parentId || replyTo?._id;
  }, [replyTo]);

  // Handle name change and cache it
  const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    cacheSet(CACHE_KEYS.NAME, value);
  }, []);

  // Handle email change and cache it
  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    cacheSet(CACHE_KEYS.EMAIL, value);
  }, []);

  // Handle form submission
  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const trimmedBody = body.trim();
    if (!trimmedBody) {
      return;
    }

    const payload: Partial<IComment> = {
      body: trimmedBody,
      // Never send the magic-link token as part of the page URL
      pageUrl: getPageUrl(),
      parentId
    };

    if (token) {
      // Logged in: the server takes identity from the token. Only send what the
      // session itself provides, never stale cached guest values.
      if (user?.email) payload.email = user.email;
      if (user?.name) payload.author = user.name;
    } else {
      payload.email = email;
      payload.author = name;
      // owner field deprecated
      payload.owner = { name, email };
    }

    dispatch(addComment(payload))
      .unwrap()
      .then(() => setBody(''))
      .catch(() => {
        // Error is handled globally by apiClient and shown by NotificationDisplay
      });
  }, [body, email, name, parentId, dispatch, token, user]);

  // Handle keyboard shortcut (Cmd/Ctrl + Enter)
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const isEnter = e.key === 'Enter' || e.keyCode === 13;
    const isModifier = e.metaKey || e.ctrlKey;
    
    if (isEnter && isModifier) {
      e.preventDefault();
      submitRef.current?.click();
    }
  }, []);

  // Set up keyboard event listener
  useLayoutEffect(() => {
    const formElement = formRef.current;
    if (!formElement) return;

    formElement.addEventListener('keydown', handleKeyDown);
    return () => {
      formElement.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <Container>
      <Form ref={formRef} onSubmit={handleSubmit}>
        <Textarea
          onChange={(e) => setBody(e.target.value)}
          placeholder={t('COMMENT_PLACEHOLDER')}
          disabled={loading}
          value={body}
          required
        />
        <Footer>
          {token ? (
            <Profile title={user?.email}>{user?.name || user?.email}</Profile>
          ) : (
            <>
              <Input
                onChange={handleNameChange}
                placeholder={t('USERNAME')}
                disabled={loading}
                value={name}
                type="text"
                required
              />
              <Input
                onChange={handleEmailChange}
                placeholder={t('EMAIL')}
                disabled={loading}
                value={email}
                type="email"
                required
              />
            </>
          )}

          <Button ref={submitRef} type="submit" disabled={loading}>
            {t('POST')}
          </Button>
        </Footer>
      </Form>
    </Container>
  );
}
