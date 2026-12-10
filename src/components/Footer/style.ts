import styled from 'styled-components';
import HeartFilled from '@ant-design/icons/HeartFilled';

export const Container = styled.div`
  width: 100%;
  line-height: 1;
  font-size: 11px;
  padding: 0 0 4px;
  text-align: center;
  box-sizing: border-box;
  margin-top: 28px;
  color: ${props => props.theme.textMuted};
`;

export const Link = styled.a`
  padding: 0 5px;
  color: inherit;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 2px;
`;

export const Heart = styled(HeartFilled)`
  color: ${props => props.theme.errorColor};
`;
