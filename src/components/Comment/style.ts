import styled from 'styled-components';

export const Item = styled.div<{ $small: boolean }>`
  display: grid;
  grid-template-columns: ${props => (props.$small ? '32px' : '40px')} minmax(0, 1fr);
  column-gap: 12px;
  padding: ${props => (props.$small ? '10px 0 0' : '12px 0')};
`;

export const Avatar = styled.img<{ $small: boolean }>`
  width: ${props => (props.$small ? '32px' : '40px')};
  height: ${props => (props.$small ? '32px' : '40px')};
  border-radius: 50%;
  object-fit: cover;
  background: ${props => props.theme.rowHover};
`;

export const Content = styled.div`
  min-width: 0;
`;

export const Header = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 4px;
  line-height: 1.4;
`;

export const Username = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  unicode-bidi: isolate;
  overflow-wrap: anywhere;
  color: ${props => props.theme.textColor};
  svg {
    font-size: 12px;
    color: ${props => props.theme.verifiedColor};
  }
`;

export const Time = styled.time`
  font-size: 12px;
  color: ${props => props.theme.textMuted};
`;

export const Body = styled.div`
  margin-top: 2px;
  font-size: 15px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  white-space: break-spaces;
  /* Text keeps its own direction (dir=auto) but aligns with the widget's */
  text-align: left;
  [dir='rtl'] & {
    text-align: right;
  }
  color: ${props => props.theme.textColor};
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 14px;
  margin-top: 4px;
  font-size: 12px;
  color: ${props => props.theme.textMuted};
`;

export const TextAction = styled.button<{ $danger?: boolean }>`
  margin: 0;
  padding: 4px 0;
  border: none;
  background: none;
  cursor: pointer;
  font: inherit;
  font-size: 12px;
  color: ${props => props.theme.textMuted};
  &:hover {
    color: ${props => (props.$danger ? props.theme.errorColor : props.theme.pillColor)};
  }
  &[aria-expanded='true'] {
    color: ${props => props.theme.pillColor};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

export const VoteContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  margin-inline-start: -4px;
`;

export const VoteButton = styled.button<{ $active?: boolean; $type: 'up' | 'down' }>`
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 4px;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 4px;
  color: ${props =>
    props.$active
      ? props.$type === 'up'
        ? props.theme.voteUpColor
        : props.theme.voteDownColor
      : props.theme.textMuted};
  &:hover {
    background: ${props => props.theme.rowHover};
    color: ${props => (props.$type === 'up' ? props.theme.voteUpColor : props.theme.voteDownColor)};
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 0;
  }
  svg {
    font-size: 13px;
  }
`;

export const VoteScore = styled.span<{ $positive?: boolean; $negative?: boolean }>`
  min-width: 14px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  font-variant-numeric: tabular-nums;
  color: ${props => (props.$positive || props.$negative ? props.theme.textColor : props.theme.textMuted)};
`;
