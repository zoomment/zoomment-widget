import styled from 'styled-components';

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  background: ${props => props.theme.overlayBackground};
`;

export const Box = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  max-width: 360px;
  border-radius: 10px;
  font-size: 13px;
  text-align: center;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.panelBackground};
  border: 1px solid ${props => props.theme.borderColor};
`;
