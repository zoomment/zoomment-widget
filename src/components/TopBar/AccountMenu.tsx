import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CaretDownFilled from '@ant-design/icons/CaretDownFilled';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout, openOwnerPanel } from '../../store/slices/authSlice';
import { useAvatar } from '../../hooks/useAvatar';
import { MenuWrap, MenuButton, Menu, MenuHeader, MenuItem } from './style';

export const ACCOUNT_BUTTON_ID = 'zoomment-account-button';
const MENU_ID = 'zoomment-account-menu';

type Props = { gravatar: string | null; canConnect: boolean };

/** Signed-in account: avatar + name; the menu holds the email, connect and Log out. */
export default function AccountMenu({ gravatar, canConnect }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const avatar = useAvatar(user?.email || '', gravatar, 0);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const name = user?.name || user?.email || '';

  const items = () => Array.from(wrapRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') || []);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  // Focus the first item on open; outside clicks close
  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && e.target instanceof Node && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      list[(index + step + list.length) % list.length]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      list[e.key === 'Home' ? 0 : list.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <MenuWrap ref={wrapRef}>
      <MenuButton
        ref={buttonRef}
        id={ACCOUNT_BUTTON_ID}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? MENU_ID : undefined}
        aria-label={name}
        title={name}
        onClick={() => setOpen(o => !o)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <img src={avatar} alt="" width={24} height={24} />
        <span aria-hidden>{name}</span>
        <CaretDownFilled aria-hidden />
      </MenuButton>
      {open && (
        <Menu id={MENU_ID} role="menu" aria-label={name} onKeyDown={onMenuKeyDown}>
          <MenuHeader role="none">
            {user?.name && <strong>{user.name}</strong>}
            {user?.email && <span>{user.email}</span>}
          </MenuHeader>
          {canConnect && (
            <MenuItem
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                close(false);
                dispatch(openOwnerPanel());
              }}
            >
              {t('CONNECT_SITE')}
            </MenuItem>
          )}
          <MenuItem
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              close(false);
              dispatch(logout());
            }}
          >
            {t('LOGOUT')}
          </MenuItem>
        </Menu>
      )}
    </MenuWrap>
  );
}
