import styled from 'styled-components';

export const Panel = styled.form`
  margin: 0 0 12px;
  padding: 14px;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13px;
  line-height: 1.4;
  color: ${props => props.theme.textColor};
  border: 1px solid ${props => props.theme.borderColor};
`;

export const Title = styled.div`
  font-size: 14px;
  font-weight: 700;
  color: ${props => props.theme.textColor};
`;

export const Notice = styled.div`
  font-size: 12px;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: 6px;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.inputBackground};
  border-inline-start: 3px solid ${props => props.theme.linkColor};
`;

export const EmailRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  > input {
    flex: 1 1 200px;
  }
`;

export const Strong = styled.strong`
  word-break: break-all;
`;
