import React, { useEffect, useMemo, useState } from 'react';
import LanguageProvider from 'providers/Language';
import ThemeProvider from 'providers/Theme';
import NotificationDisplay from './components/NotificationDisplay';
import { FadeIn, Frame } from 'components/FadeIn/style';

import Editor from 'components/Editor';
import Comments from 'components/Comments';
import Footer from 'components/Footer';
import ReactionsComponent from './components/Reactions';
import TopBar from './components/TopBar';
import OwnerPanelHost from './components/OwnerPanelHost';
import { IsolationStyle } from './utils/isolation';

import { parseEmotions } from './utils/emotions';
import { getPageId, onPageChange } from './utils/urlChange';
import { useMutableAttribute } from './hooks/useMutableAttribute';
import { useTokenSync } from './hooks/useTokenSync';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { replay } from './store/slices/commentsSlice';

const App = ({ commentsElement }: { commentsElement: HTMLElement }) => {
  const dispatch = useAppDispatch();
  const theme = useMutableAttribute(commentsElement, 'data-theme');
  const language = useMutableAttribute(commentsElement, 'data-language');
  const emotionsAttr = useMutableAttribute(commentsElement, 'data-emotions');
  const gravatar = useMutableAttribute(commentsElement, 'data-gravatar');
  const visitors = useMutableAttribute(commentsElement, 'data-visitors');
  useTokenSync(); // Sync token to cookie when it changes

  const ownerPanelOpen = useAppSelector(state => state.auth.ownerPanelOpen);
  const emotions = useMemo(() => parseEmotions(emotionsAttr), [emotionsAttr]);

  // SPA navigation (or a data-ignore-language change): when the page id changes,
  // remount the data components so comments/reactions/visitors are fetched for
  // the new page. See utils/pageId.ts for how the id is built.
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
      {/* Browser defaults inside the widget, whatever the host page's CSS says */}
      <IsolationStyle />
      <LanguageProvider language={language}>
        <FadeIn>
          <NotificationDisplay />
          <Frame>
            <React.Fragment key={`${pageId}:top`}>
              {emotions.length > 0 && <ReactionsComponent emotions={emotions} />}
            </React.Fragment>
            <TopBar gravatar={gravatar} showViews={visitors === 'true'} pageId={pageId} />
            <React.Fragment key={`${pageId}:main`}>
              <Editor gravatar={gravatar} />
              <Comments gravatar={gravatar} />
            </React.Fragment>
            {/* The owner dashboard: a dialog portalled over the page */}
            {ownerPanelOpen && <OwnerPanelHost />}
            <Footer />
          </Frame>
        </FadeIn>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
