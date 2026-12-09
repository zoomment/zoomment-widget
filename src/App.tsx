import React, { useEffect, useMemo, useState } from 'react';
import LanguageProvider from 'providers/Language';
import ThemeProvider from 'providers/Theme';
import NotificationDisplay from './components/NotificationDisplay';
import { FadeIn } from 'components/FadeIn/style';

import Editor from 'components/Editor';
import Comments from 'components/Comments';
import Footer from 'components/Footer';
import ReactionsComponent from './components/Reactions';
import Visitors from './components/Visitors';
import UserProfile from './components/UserProfile';

import { parseEmotions } from './utils/emotions';
import { getPageId, onPageChange } from './utils/urlChange';
import { useMutableAttribute } from './hooks/useMutableAttribute';
import { useTokenSync } from './hooks/useTokenSync';
import { useAppDispatch } from './store/hooks';
import { replay } from './store/slices/commentsSlice';

const App = ({ commentsElement }: { commentsElement: HTMLElement }) => {
  const dispatch = useAppDispatch();
  const theme = useMutableAttribute(commentsElement, 'data-theme');
  const language = useMutableAttribute(commentsElement, 'data-language');
  const emotionsAttr = useMutableAttribute(commentsElement, 'data-emotions');
  const gravatar = useMutableAttribute(commentsElement, 'data-gravatar');
  const visitors = useMutableAttribute(commentsElement, 'data-visitors');
  useTokenSync(); // Sync token to cookie when it changes

  const emotions = useMemo(() => parseEmotions(emotionsAttr), [emotionsAttr]);

  // SPA navigation: when the page (hostname + pathname) changes, remount the
  // data components so comments/reactions/visitors are fetched for the new page.
  const [pageId, setPageId] = useState(getPageId);
  useEffect(
    () =>
      onPageChange(nextPageId => {
        dispatch(replay(undefined));
        setPageId(nextPageId);
      }),
    [dispatch]
  );

  return (
    <ThemeProvider theme={theme}>
      <LanguageProvider language={language}>
        <FadeIn>
          <NotificationDisplay />
          <React.Fragment key={`${pageId}:top`}>
            {emotions.length > 0 && <ReactionsComponent emotions={emotions} />}
            {visitors === 'true' && <Visitors />}
          </React.Fragment>
          {/* Session UI is not page-specific: keep it mounted across SPA navigation */}
          <UserProfile />
          <React.Fragment key={`${pageId}:main`}>
            <Editor />
            <Comments gravatar={gravatar} />
          </React.Fragment>
          <Footer />
        </FadeIn>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
