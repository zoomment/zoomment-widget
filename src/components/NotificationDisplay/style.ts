import styled from 'styled-components';
import CloseOutlined from '@ant-design/icons/CloseOutlined';

const Message = styled.div`
  color: ${props => props.theme.buttonColor};
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  border-radius: 4px;
  position: relative;
  margin-bottom: 10px;
  letter-spacing: 0.5px;
  padding-block: 5px;
  padding-inline: 10px 30px;
`;

export const ErrorMessage = styled(Message)`
  background: ${props => props.theme.dangerFill};
`;

export const SuccessMessage = styled(Message)`
  background: ${props => props.theme.successFill};
`;

export const Close = styled(CloseOutlined)`
  position: absolute;
  inset-inline-end: 12px;
  top: 9px;
  cursor: pointer;
  opacity: 0.8;
  
  &:hover {
    opacity: 1;
  }
`;
