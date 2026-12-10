import styled, { keyframes } from 'styled-components';

// Small building blocks shared by the sign-in form and the (lazy) owner panel.

export const PrimaryButton = styled.button`
  border: none;
  margin: 0;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  font-family: inherit;
  line-height: 1.2;
  padding: 9px 16px;
  border-radius: 6px;
  white-space: nowrap;
  letter-spacing: 0.3px;
  color: ${props => props.theme.buttonColor};
  background: ${props => props.theme.buttonBackground};
  transition: background 0.2s;
  &:hover:not(:disabled) {
    background: ${props => props.theme.buttonBackgroundHover};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
  }
`;

/* Same fill in every theme so white text keeps its contrast */
export const DangerButton = styled(PrimaryButton)`
  color: ${props => props.theme.buttonColor};
  background: ${props => props.theme.dangerFill};
  &:hover:not(:disabled) {
    background: ${props => props.theme.dangerFill};
    filter: brightness(1.1);
  }
`;

export const SecondaryButton = styled(PrimaryButton)`
  color: ${props => props.theme.textColor};
  background: transparent;
  border: 1px solid ${props => props.theme.borderColor};
  padding: 8px 15px;
  &:hover:not(:disabled) {
    background: ${props => props.theme.borderColor};
  }
`;

export const LinkButton = styled.button<{ $danger?: boolean }>`
  border: none;
  margin: 0;
  padding: 2px 0;
  cursor: pointer;
  background: none;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  line-height: 1.3;
  color: ${props => (props.$danger ? props.theme.errorColor : props.theme.pillColor)};
  text-underline-offset: 2px;
  &:hover:not(:disabled) {
    text-decoration: underline;
    color: ${props => (props.$danger ? props.theme.errorColor : props.theme.pillColor)};
  }
  &:disabled {
    cursor: default;
    color: ${props => props.theme.textMuted};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

export const TextInput = styled.input`
  margin: 0;
  width: 100%;
  min-width: 0;
  font-size: 14px;
  line-height: 1.3;
  padding: 8px 10px;
  border-radius: 6px;
  font-family: inherit;
  box-sizing: border-box;
  box-shadow: none;
  appearance: none;
  outline: none;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.inputBackground};
  border: 1px solid ${props => props.theme.fieldBorder};
  &:focus {
    border-color: ${props => props.theme.focusRing};
    box-shadow: 0 0 0 1px ${props => props.theme.focusRing};
  }
  &:disabled {
    opacity: 0.7;
  }
`;

export const ErrorText = styled.div`
  font-size: 12px;
  line-height: 1.4;
  padding: 6px 10px;
  border-radius: 6px;
  color: ${props => props.theme.errorText};
  background: ${props => props.theme.errorBackground};
`;

export const Muted = styled.div`
  font-size: 12px;
  line-height: 1.5;
  color: ${props => props.theme.textMuted};
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const spin = keyframes`
  0% { transform: rotate(0); }
  100% { transform: rotate(360deg); }
`;

export const Spinner = styled.span`
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  display: inline-block;
  border-radius: 50%;
  vertical-align: middle;
  animation: ${spin} 0.9s linear infinite;
  border: 2px solid ${props => props.theme.textMuted};
  border-top-color: transparent;
`;

// In-flow panel grammar shared by sign-in and the owner panel: a hairline box in the
// widget's column (never an overlay), a head row with a title and quiet controls.

export const SurfaceHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding-block: 8px;
  padding-inline: 0;
  min-height: 44px;
  box-sizing: border-box;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
`;

export const SurfaceTitle = styled.h2`
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  padding: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0;
  color: ${props => props.theme.textColor};
`;

/** Text button for secondary controls (Log out, Settings, Back) */
export const QuietButton = styled.button`
  border: none;
  margin: 0;
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  background: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  font-family: inherit;
  line-height: 1.3;
  white-space: nowrap;
  color: ${props => props.theme.textMuted};
  &:hover:not(:disabled) {
    color: ${props => props.theme.textColor};
    background: ${props => props.theme.rowHover};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 1px;
  }
`;

export const IconButton = styled(QuietButton)`
  width: 32px;
  height: 32px;
  padding: 0;
  justify-content: center;
  font-size: 13px;
`;
