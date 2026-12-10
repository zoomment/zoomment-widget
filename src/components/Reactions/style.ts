import styled, { css } from 'styled-components';

/** Narrow viewport or narrow host column (the widget frame is the container) */
const narrow = (rules: ReturnType<typeof css>) => css`
  @media (max-width: 480px) {
    ${rules}
  }
  @container (max-width: 480px) {
    ${rules}
  }
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0 0 40px;
  padding: 0;
  ${narrow(css`
    gap: 5px;
  `)}
`;

export const Chip = styled.button<{ $selected: boolean }>`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 56px;
  height: 60px;
  margin: 0;
  padding: 0;
  border-radius: 12px;
  cursor: pointer;
  font: inherit;
  font-size: 22px;
  line-height: 1;
  user-select: none;
  color: ${props => props.theme.textColor};
  background: ${props => (props.$selected ? props.theme.pillBackground : 'transparent')};
  border: 1px solid ${props => (props.$selected ? props.theme.accent : props.theme.dividerColor)};
  transition: border-color 0.15s ease-out, background-color 0.15s ease-out;
  &:hover {
    border-color: ${props => (props.$selected ? props.theme.accent : props.theme.fieldBorder)};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
  }
  ${narrow(css`
    width: 42px;
    height: 54px;
    font-size: 20px;
  `)}
`;

export const Count = styled.span<{ $zero?: boolean }>`
  font-size: 13px;
  font-weight: 600;
  color: ${props => (props.$zero ? props.theme.textMuted : props.theme.textColor)};
  font-variant-numeric: tabular-nums;
`;
