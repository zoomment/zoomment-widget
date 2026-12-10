import styled, { css } from 'styled-components';
import { TextInput } from '../ui/style';

const narrow = (rules: ReturnType<typeof css>) => css`
  @media (max-width: 480px) {
    ${rules}
  }
  @container (max-width: 480px) {
    ${rules}
  }
`;

export const Composer = styled.form<{ $small: boolean }>`
  display: grid;
  grid-template-columns: ${props => (props.$small ? '32px' : '40px')} minmax(0, 1fr);
  column-gap: 12px;
  margin: ${props => (props.$small ? '12px 0 4px' : '16px 0 16px')};
  font-size: 14px;
  line-height: 1.4;
  color: ${props => props.theme.textColor};
  ${narrow(css`
    column-gap: 10px;
  `)}
`;

export const Avatar = styled.img<{ $small: boolean }>`
  width: ${props => (props.$small ? '32px' : '40px')};
  height: ${props => (props.$small ? '32px' : '40px')};
  border-radius: 50%;
  object-fit: cover;
  background: ${props => props.theme.rowHover};
`;

export const Main = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Textarea = styled.textarea<{ $small: boolean }>`
  display: block;
  width: 100%;
  min-height: ${props => (props.$small ? '56px' : '70px')};
  margin: 0;
  padding: 10px 12px;
  max-height: 320px;
  overflow-y: auto;
  box-sizing: border-box;
  resize: none;
  border-radius: 8px;
  font: inherit;
  font-size: 15px;
  line-height: 1.5;
  outline: none;
  box-shadow: none;
  color: ${props => props.theme.textColor};
  background: transparent;
  border: 1px solid ${props => props.theme.fieldBorder};
  transition: border-color 0.15s ease-out;
  &::placeholder {
    color: ${props => props.theme.textMuted};
  }
  &:focus {
    border-color: ${props => props.theme.focusRing};
    box-shadow: 0 0 0 1px ${props => props.theme.focusRing};
  }
  &:disabled {
    opacity: 0.7;
  }
`;

export const Below = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
`;

export const Fields = styled.div`
  flex: 1 1 22em;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
`;

export const Field = styled(TextInput)`
  flex: 1 1 9em;
  width: auto;
  padding: 6px 10px;
  font-size: 13px;
  background: transparent;
  border-color: ${props => props.theme.fieldBorder};
  &:focus {
    border-color: ${props => props.theme.focusRing};
    box-shadow: 0 0 0 1px ${props => props.theme.focusRing};
  }
  &[aria-invalid='true'] {
    border-color: ${props => props.theme.errorText};
  }
`;

export const Post = styled.button`
  margin: 0;
  margin-inline-start: auto;
  padding: 7px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  color: ${props => props.theme.buttonColor};
  background: ${props => props.theme.accent};
  transition: background 0.15s ease-out;
  &:hover:not(:disabled) {
    background: ${props => props.theme.accentHover};
  }
  &:disabled {
    opacity: 0.7;
    cursor: progress;
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
  }
`;

export const SentTo = styled.div`
  flex: 1 1 100%;
  min-width: 0;
  font-size: 13px;
  color: ${props => props.theme.textMuted};
  > strong {
    font-weight: 600;
    color: ${props => props.theme.textColor};
    direction: ltr;
    unicode-bidi: isolate;
    word-break: break-all;
  }
`;

export const Hint = styled.div`
  font-size: 12px;
  color: ${props => props.theme.textMuted};
`;

export const Notice = styled.div`
  font-size: 12px;
  font-weight: 600;
  padding: 8px 10px;
  border-radius: 6px;
  color: ${props => props.theme.pillColor};
  background: ${props => props.theme.pillBackground};
`;

export const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
`;

export const IdentityBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
