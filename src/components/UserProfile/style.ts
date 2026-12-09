import styled from 'styled-components';

/** "Signed in as" label shown in the editor footer instead of name/email inputs */
export const Profile = styled.div`
  flex: 1;
  min-width: 0;
  line-height: 1;
  font-size: 11px;
  padding: 10px 10px;
  font-weight: 700;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: ${props => props.theme.textColor};
  display: flex;
  align-items: center;
`;

export const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
  min-height: 24px;
  margin-bottom: 10px;
  font-size: 12px;
  line-height: 1.3;
  color: ${props => props.theme.textMuted};
`;

export const Who = styled.div`
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  flex: 1 1 auto;
  overflow: hidden;
`;

export const Name = styled.span`
  font-weight: 700;
  color: ${props => props.theme.textColor};
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

export const Email = styled.span`
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: ${props => props.theme.textMuted};
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-inline-start: auto;
`;

export const DashboardButton = styled.button`
  border: 1px solid ${props => props.theme.borderColor};
  margin: 0;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  line-height: 1.2;
  padding: 4px 10px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.inputBackground};
  &:hover {
    border-color: ${props => props.theme.linkColor};
    color: ${props => props.theme.linkColor};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.linkColorHover};
    outline-offset: 2px;
  }
`;

export const ConnectLine = styled.div`
  margin: -4px 0 10px;
  font-size: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px;
  color: ${props => props.theme.textMuted};
`;
