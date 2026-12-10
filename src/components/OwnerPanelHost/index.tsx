import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import { useAppDispatch } from '../../store/hooks';
import { closeOwnerPanel } from '../../store/slices/authSlice';
import { lockScroll } from '../../utils/scrollLock';
import { DIALOG_ROOT_ID } from '../../utils/isolation';
import { PrimaryButton, QuietButton, Spinner, Row } from '../ui/style';
import { Backdrop, Dialog, ShellHead, ShellTitle, ShellBody, ShellClose } from './style';

/** The owner dashboard is a separate chunk: only owners opening it download it. */
export const loadOwnerPanel = () => import('../../admin');

export const OWNER_PANEL_ID = 'zoomment-owner-panel';
/** Labels the dialog; the dashboard's own header reuses it */
export const OWNER_TITLE_ID = 'zoomment-owner-title';
/** The Dashboard button that opens the dialog */
export const OWNER_TOGGLE_ID = 'zoomment-owner-toggle';
/** The account menu button: where focus returns when the dialog was opened from its menu */
const ACCOUNT_BUTTON_ID = 'zoomment-account-button';

/** Focus the first existing element of `ids` after React has committed the current update. */
export const focusById = (...ids: string[]) => {
  setTimeout(() => {
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) {
        element.focus();
        return;
      }
    }
  }, 0);
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Tabbable elements inside `root`, skipping hidden panes */
export const tabbables = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => !el.closest('[hidden]'));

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

/**
 * The owner dashboard as a modal dialog over the page. The conversation stays where it
 * is; Esc, the backdrop or Close return focus to the Dashboard button.
 */
export default function OwnerPanelHost() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  // New lazy component per attempt so "Retry" re-requests the chunk
  const OwnerPanel = useMemo(() => React.lazy(loadOwnerPanel), [attempt]);

  const close = useCallback(() => {
    dispatch(closeOwnerPanel());
    focusById(OWNER_TOGGLE_ID, ACCOUNT_BUTTON_ID);
  }, [dispatch]);

  useLayoutEffect(() => lockScroll(), []);
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  // Modal: focus that lands outside (a removed button, a click on the page) comes back in,
  // and Esc works wherever focus is
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const dialog = dialogRef.current;
      if (dialog && e.target instanceof Node && !dialog.contains(e.target)) dialog.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (e.key === 'Escape' && !e.defaultPrevented && dialog && !(e.target instanceof Node && dialog.contains(e.target))) {
        close();
      }
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('keydown', onKey);
    };
  }, [close]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && !e.defaultPrevented) {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab' || !dialogRef.current) return;
    // Keep Tab inside the dialog
    const items = tabbables(dialogRef.current);
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === dialogRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const shell = (body: React.ReactNode) => (
    <>
      <ShellHead>
        <ShellTitle id={OWNER_TITLE_ID}>{t('DASHBOARD')}</ShellTitle>
        <ShellClose type="button" onClick={close} aria-label={t('CLOSE')} title={t('CLOSE')}>
          <CloseOutlined aria-hidden />
        </ShellClose>
      </ShellHead>
      <ShellBody>{body}</ShellBody>
    </>
  );

  const loading = shell(
    <Row aria-busy="true">
      <Spinner aria-hidden /> {t('LOADING')}
    </Row>
  );

  const failed = shell(
    <>
      <div role="alert">{t('PANEL_LOAD_FAILED')}</div>
      <Row>
        <PrimaryButton type="button" onClick={() => setAttempt(n => n + 1)}>
          {t('RETRY')}
        </PrimaryButton>
        <QuietButton type="button" onClick={close}>
          {t('CLOSE')}
        </QuietButton>
      </Row>
    </>
  );

  return createPortal(
    <Backdrop
      id={DIALOG_ROOT_ID}
      dir={i18n.dir()}
      lang={i18n.language}
      data-zoomment-dialog=""
      onMouseDown={e => {
        // Only a press on the dimmed area itself closes
        if (e.target === e.currentTarget) close();
      }}
    >
      <Dialog
        ref={dialogRef}
        id={OWNER_PANEL_ID}
        role="dialog"
        aria-modal="true"
        aria-labelledby={OWNER_TITLE_ID}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <LoadBoundary key={attempt} fallback={failed}>
          <Suspense fallback={loading}>
            <OwnerPanel onClose={close} />
          </Suspense>
        </LoadBoundary>
      </Dialog>
    </Backdrop>,
    document.body
  );
}
