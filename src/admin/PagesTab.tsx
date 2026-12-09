import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorText, LinkButton, Spinner } from '../components/ui/style';
import { listOwnerPages, PageViews } from './api';
import { useMounted, useOwnerRequest } from './useOwnerRequest';
import { Center, Summary, List, PageRow, PageId, Count } from './style';

/** Page views per page of the site, most viewed first. */
export default function PagesTab() {
  const { t } = useTranslation();
  const request = useOwnerRequest();
  const mounted = useMounted();
  const [pages, setPages] = useState<PageViews[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setPages(null);
    const result = await request(listOwnerPages);
    if (!mounted.current) return;
    if (result.ok) setPages(result.data.pages);
    else setError(result.error);
  }, [request, mounted]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <Center style={{ flexDirection: 'column' }}>
        <ErrorText role="alert">{error}</ErrorText>
        <LinkButton type="button" onClick={load}>
          {t('RETRY')}
        </LinkButton>
      </Center>
    );
  }

  if (!pages) {
    return (
      <Center>
        <Spinner aria-hidden /> {t('LOADING')}
      </Center>
    );
  }

  if (pages.length === 0) return <Center>{t('NO_PAGES')}</Center>;

  const totalViews = pages.reduce((sum, p) => sum + p.count, 0);

  return (
    <>
      <Summary>{t('TOTAL_VIEWS', { count: totalViews })}</Summary>
      <List>
        {pages.map(page => (
          <PageRow key={page.pageId}>
            <PageId title={page.pageId}>{page.pageId}</PageId>
            <Count>
              {page.count} {page.count === 1 ? t('VISITOR') : t('VISITORS')}
            </Count>
          </PageRow>
        ))}
      </List>
    </>
  );
}
