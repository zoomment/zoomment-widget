import styled, { css, keyframes } from 'styled-components';
import { IconButton } from '../ui/style';

/** The dialog is fixed to the viewport, so its narrow layout follows the viewport */
export const phone = (rules: ReturnType<typeof css>) => css`
  @media (max-width: 640px) {
    ${rules}
  }
`;

const fade = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const rise = keyframes`
  from { opacity: 0; transform: scale(0.98); }
  to { opacity: 1; transform: none; }
`;

/**
 * Portalled to <body>: nothing is inherited from the widget, and host-page CSS is
 * reset here (type, colour, alignment, box model).
 */
export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 24px;
  box-sizing: border-box;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-size: 15px;
  font-weight: 400;
  font-style: normal;
  line-height: 1.5;
  letter-spacing: normal;
  text-align: start;
  text-transform: none;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.backdrop};
  animation: ${fade} 0.15s ease-out;
  -webkit-font-smoothing: antialiased;
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  &::selection,
  & *::selection {
    color: ${props => props.theme.textColor};
    background: ${props => props.theme.accentSelection};
  }
  & input {
    caret-color: ${props => props.theme.accent};
  }
  ${phone(css`
    padding: 0;
  `)}
  @media (prefers-reduced-motion: reduce) {
    &,
    & * {
      animation: none !important;
      transition: none !important;
    }
  }
`;

export const Dialog = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(1080px, calc(100vw - 48px));
  height: min(760px, calc(100vh - 48px));
  overflow: hidden;
  border-radius: 12px;
  background: ${props => props.theme.menuBackground};
  box-shadow: ${props => props.theme.menuShadow};
  animation: ${rise} 0.15s cubic-bezier(0.16, 1, 0.3, 1);
  outline: none;
  ${phone(css`
    width: 100%;
    height: 100%;
    border-radius: 0;
  `)}
`;

/* Loading / failed shell shown while the dashboard chunk arrives */

export const ShellHead = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding-block: 10px;
  padding-inline: 20px 12px;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
`;

export const ShellTitle = styled.h2`
  flex: 1 1 auto;
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
  color: ${props => props.theme.textColor};
`;

export const ShellClose = styled(IconButton)`
  width: 36px;
  height: 36px;
  font-size: 14px;
`;

export const ShellBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 20px;
  font-size: 14px;
`;
