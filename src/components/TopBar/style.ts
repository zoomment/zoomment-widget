import styled, { css } from 'styled-components';

const narrow = (rules: ReturnType<typeof css>) => css`
  @media (max-width: 480px) {
    ${rules}
  }
  @container (max-width: 480px) {
    ${rules}
  }
`;

const focusRing = css`
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
  }
`;

export const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 16px;
  padding-bottom: 8px;
  font-size: 14px;
  line-height: 1.3;
  color: ${props => props.theme.textColor};
  border-bottom: 1px solid ${props => props.theme.dividerColor};
  /* Narrow: count and account on the first row, Sort and Dashboard under it at the start */
  ${narrow(css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas: 'counts account' 'tools tools';
    gap: 6px 12px;
  `)}
`;

export const Counts = styled.div`
  grid-area: counts;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 6px;
  min-width: 0;
  font-variant-numeric: tabular-nums;
  > strong {
    font-size: 16px;
    font-weight: 700;
  }
`;

export const Muted = styled.span`
  color: ${props => props.theme.textMuted};
`;

/** Sort and Dashboard */
export const Tools = styled.div`
  grid-area: tools;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 14px;
  margin-inline-start: auto;
  &:empty {
    display: none;
  }
  ${narrow(css`
    margin-inline-start: 0;
    gap: 4px 16px;
  `)}
`;

export const Account = styled.div`
  grid-area: account;
  display: flex;
  align-items: center;
  justify-self: end;
`;

export const SortLabel = styled.label`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  color: ${props => props.theme.textMuted};
  > select {
    appearance: none;
    margin: 0;
    padding: 4px 16px 4px 2px;
    padding-inline: 2px 16px;
    border: none;
    border-radius: 4px;
    background: transparent;
    font: inherit;
    cursor: pointer;
    color: ${props => props.theme.textColor};
    ${focusRing};
  }
  > select option {
    color: initial;
  }
  > .anticon {
    position: absolute;
    inset-inline-end: 2px;
    font-size: 9px;
    pointer-events: none;
    color: ${props => props.theme.textMuted};
  }
`;

export const TextButton = styled.button<{ $active?: boolean }>`
  margin: 0;
  padding: 4px 2px;
  border: none;
  border-radius: 4px;
  background: none;
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  white-space: nowrap;
  color: ${props => (props.$active ? props.theme.pillColor : props.theme.textColor)};
  text-decoration: ${props => (props.$active ? 'underline' : 'none')};
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
  &:hover {
    color: ${props => props.theme.pillColor};
  }
  ${focusRing};
`;

export const MenuWrap = styled.div`
  position: relative;
`;

export const MenuButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 14em;
  margin: 0;
  padding: 2px 2px;
  border: none;
  border-radius: 999px;
  background: none;
  cursor: pointer;
  font: inherit;
  color: ${props => props.theme.textColor};
  > img {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    border-radius: 50%;
  }
  > span:not(.anticon) {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    unicode-bidi: isolate;
  }
  > .anticon {
    font-size: 9px;
    color: ${props => props.theme.textMuted};
  }
  &:hover > span:not(.anticon) {
    color: ${props => props.theme.pillColor};
  }
  ${focusRing};
  ${narrow(css`
    > span:not(.anticon) {
      display: none;
    }
  `)}
`;

export const Menu = styled.div`
  position: absolute;
  z-index: 10;
  top: calc(100% + 6px);
  inset-inline-end: 0;
  min-width: 200px;
  max-width: min(280px, 90vw);
  padding: 6px;
  border-radius: 8px;
  box-sizing: border-box;
  font-size: 13px;
  text-align: start;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.menuBackground};
  border: 1px solid ${props => props.theme.dividerColor};
  box-shadow: ${props => props.theme.menuShadow};
`;

export const MenuHeader = styled.div`
  padding: 6px 10px 8px;
  margin-bottom: 4px;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
  > strong {
    display: block;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  > span {
    display: block;
    font-size: 12px;
    direction: ltr;
    unicode-bidi: isolate;
    text-align: start;
    overflow-wrap: anywhere;
    color: ${props => props.theme.textMuted};
  }
`;

export const MenuItem = styled.button`
  display: block;
  width: 100%;
  margin: 0;
  padding: 7px 10px;
  border: none;
  border-radius: 6px;
  background: none;
  cursor: pointer;
  font: inherit;
  text-align: start;
  color: ${props => props.theme.textColor};
  &:hover,
  &:focus {
    outline: none;
    background: ${props => props.theme.rowHover};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: -2px;
  }
`;
