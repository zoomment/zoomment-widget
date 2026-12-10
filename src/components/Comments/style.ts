import styled from 'styled-components';

export const Container = styled.div`
  margin-top: 4px;
`;

export const List = styled.div`
  padding: 0;
`;

export const NoResult = styled.div`
  padding: 32px 0;
  font-size: 15px;
  text-align: center;
  color: ${props => props.theme.textMuted};
`;

export const Nested = styled.div`
  margin-top: 4px;
`;

/** Quiet centred text button at the end of the list */
export const LoadMore = styled.button`
  display: block;
  margin: 16px auto 0;
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  background: none;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.pillColor};
  &:hover:not(:disabled) {
    background: ${props => props.theme.rowHover};
  }
  &:disabled {
    cursor: progress;
    color: ${props => props.theme.textMuted};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
  }
`;

export const ShowReplies = styled.button`
  margin: 6px 0 0;
  padding: 4px 0;
  border: none;
  background: none;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.pillColor};
  &:hover:not(:disabled) {
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  &:disabled {
    cursor: progress;
    color: ${props => props.theme.textMuted};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
    border-radius: 2px;
  }
`;
