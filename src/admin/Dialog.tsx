import React, { useEffect, useRef } from 'react';
import { Overlay } from '../components/OwnerPanelHost/style';
import { Panel } from './style';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const focusables = (root: HTMLElement | null): HTMLElement[] =>
  root
    ? Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        el => !el.hasAttribute('hidden') && el.getClientRects().length > 0
      )
    : [];

type Props = {
  labelledBy: string;
  onClose: () => void;
  children: React.ReactNode;
};

/**
 * Modal rendered inside the widget's own DOM (no portal, no global CSS): focus is moved
 * in and kept in (Tab / Shift+Tab wrap), Esc or a backdrop click closes it.
 */
export default function Dialog({ labelledBy, onClose, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const pressedOnBackdrop = useRef(false);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    panel.focus();

    // Pull focus back if it escapes (e.g. programmatic focus by the host page)
    const onFocusIn = (e: FocusEvent) => {
      if (panelRef.current && e.target instanceof Node && !panelRef.current.contains(e.target)) {
        panelRef.current.focus();
      }
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = focusables(panelRef.current);
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <Overlay
      data-zoomment-owner-panel=""
      onKeyDown={onKeyDown}
      onMouseDown={e => {
        pressedOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={e => {
        if (pressedOnBackdrop.current && e.target === e.currentTarget) onClose();
        pressedOnBackdrop.current = false;
      }}
    >
      <Panel ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}>
        {children}
      </Panel>
    </Overlay>
  );
}
