import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from '../../store/hooks';
import { closeOwnerPanel } from '../../store/slices/authSlice';
import { PrimaryButton, SecondaryButton, Spinner, Row } from '../ui/style';
import { Overlay, Box } from './style';

/** The owner panel is a separate chunk: only owners opening it download it. */
export const loadOwnerPanel = () => import('../../admin');

type FallbackProps = { onClose: () => void; children: React.ReactNode; label: string };

function Fallback({ onClose, children, label }: FallbackProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <Overlay
      onKeyDown={e => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <Box ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        {children}
      </Box>
    </Overlay>
  );
}

type BoundaryProps = { fallback: React.ReactNode; children: React.ReactNode };

class LoadBoundary extends React.Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('Zoomment: failed to load the dashboard', error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function OwnerPanelHost() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [attempt, setAttempt] = useState(0);
  // New lazy component per attempt so "Retry" re-requests the chunk
  const OwnerPanel = useMemo(() => React.lazy(loadOwnerPanel), [attempt]);
  const close = useCallback(() => dispatch(closeOwnerPanel()), [dispatch]);

  // Return focus to the button that opened the panel
  const opener = useRef<Element | null>(document.activeElement);
  useEffect(
    () => () => {
      const element = opener.current as HTMLElement | null;
      if (element && element.isConnected && typeof element.focus === 'function') element.focus();
    },
    []
  );

  const loading = (
    <Fallback onClose={close} label={t('DASHBOARD')}>
      <Row>
        <Spinner aria-hidden /> {t('LOADING')}
      </Row>
    </Fallback>
  );

  const failed = (
    <Fallback onClose={close} label={t('DASHBOARD')}>
      <div role="alert">{t('PANEL_LOAD_FAILED')}</div>
      <Row>
        <PrimaryButton type="button" onClick={() => setAttempt(n => n + 1)}>
          {t('RETRY')}
        </PrimaryButton>
        <SecondaryButton type="button" onClick={close}>
          {t('CLOSE')}
        </SecondaryButton>
      </Row>
    </Fallback>
  );

  return (
    <LoadBoundary key={attempt} fallback={failed}>
      <Suspense fallback={loading}>
        <OwnerPanel onClose={close} />
      </Suspense>
    </LoadBoundary>
  );
}
