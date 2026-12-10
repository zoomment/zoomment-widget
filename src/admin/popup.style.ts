import styled, { css } from 'styled-components';
import { LinkButton, QuietButton, TextInput } from '../components/ui/style';
import { phone } from '../components/OwnerPanelHost/style';

const focusInset = css`
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: -2px;
  }
`;

/** Phones: a 44px touch area around a small text control, without changing its look */
export const touchArea = css`
  ${phone(css`
    position: relative;
    &::after {
      content: '';
      position: absolute;
      inset: 50% -8px auto;
      height: 44px;
      min-width: 44px;
      transform: translateY(-50%);
    }
  `)}
`;

const scrollArea = css`
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: ${props => props.theme.fieldBorder} transparent;
`;

/* ---------- Header ---------- */

export const Head = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 20px;
  flex-shrink: 0;
  min-height: 56px;
  padding-block: 10px;
  padding-inline: 20px 12px;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
`;

export const TitleBlock = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
`;

export const Title = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
  color: ${props => props.theme.textColor};
`;

export const Domain = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  direction: ltr;
  unicode-bidi: isolate;
  font-size: 13px;
  color: ${props => props.theme.textMuted};
`;

export const Totals = styled.p`
  margin: 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: ${props => props.theme.textMuted};
  b {
    font-weight: 600;
    color: ${props => props.theme.textColor};
  }
  ${phone(css`
    order: 3;
    flex-basis: 100%;
  `)}
`;

export const HeadActions = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-inline-start: auto;
`;

export const HeadButton = styled(QuietButton)`
  min-height: 36px;
  font-size: 13px;
  ${phone(css`
    min-height: 44px;
  `)}
`;

export const CloseButton = styled(QuietButton)`
  width: 36px;
  height: 36px;
  padding: 0;
  justify-content: center;
  font-size: 14px;
  ${phone(css`
    width: 44px;
    height: 44px;
  `)}
`;

/* ---------- Two panes ---------- */

export const Panes = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  &[hidden] {
    display: none;
  }
  ${phone(css`
    grid-template-columns: minmax(0, 1fr);
  `)}
`;

export const Single = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  padding: 4px 24px 24px;
  ${scrollArea};
  ${phone(css`
    padding-inline: 16px;
  `)}
`;

export const Pane = styled.section`
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  &[hidden] {
    display: none;
  }
`;

/* Navigation: its own neutral layer, so it never reads as more content */
export const ListPane = styled(Pane)`
  background: ${props => props.theme.paneBackground};
  border-inline-end: 1px solid ${props => props.theme.dividerColor};
  /* Fields sit on the dialog surface, lifted off the tinted pane */
  input {
    background: ${props => props.theme.menuBackground};
  }
  ${phone(css`
    border-inline-end: none;
  `)}
`;

export const PaneTools = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
`;

export const Search = styled(TextInput)`
  width: 100%;
  min-height: 36px;
  font-size: 14px;
  /* 16px on phones: iOS zooms into smaller fields */
  ${phone(css`
    min-height: 44px;
    font-size: 16px;
  `)}
  &::placeholder {
    color: ${props => props.theme.textMuted};
  }
  &::-webkit-search-cancel-button {
    cursor: pointer;
  }
`;

export const Scroll = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  ${scrollArea};
`;

/* Page list */

export const PageList = styled.ul`
  margin: 0;
  padding: 6px 8px;
  list-style: none;
`;

/* "All comments" is the site-wide view; the pages follow below a hairline */
export const PageItem = styled.li`
  margin: 0;
  padding: 0;
  &:first-child:not(:last-child) {
    margin-bottom: 6px;
    padding-bottom: 6px;
    border-bottom: 1px solid ${props => props.theme.dividerColor};
  }
`;

/* Icon column, then the path over its counts */
export const PageButton = styled.button`
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr);
  column-gap: 10px;
  row-gap: 2px;
  align-items: center;
  width: 100%;
  margin: 0;
  padding: 8px 10px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font: inherit;
  text-align: start;
  color: ${props => props.theme.textColor};
  background: transparent;
  transition: background-color 0.15s ease-out;
  &:hover {
    background: ${props => props.theme.rowHover};
  }
  &[aria-current='true'] {
    background: ${props => props.theme.rowSelected};
  }
  ${focusInset};
`;

export const PageIcon = styled.span`
  display: inline-flex;
  justify-content: center;
  font-size: 14px;
  color: ${props => props.theme.textMuted};
  [aria-current='true'] > & {
    color: ${props => props.theme.pillColor};
  }
`;

export const PageLine = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  [aria-current='true'] > & {
    font-weight: 600;
    color: ${props => props.theme.pillColor};
  }
`;

export const Path = styled.span`
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  direction: ltr;
  unicode-bidi: isolate;
`;

export const PageMeta = styled.span`
  grid-column: 2;
  font-size: 12px;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
  color: ${props => props.theme.textMuted};
`;

export const ListEnd = styled.div`
  padding: 8px 16px 16px;
`;

/* Comments pane */

export const PaneHead = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 12px 24px;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
  ${phone(css`
    padding-inline: 16px;
  `)}
`;

export const PaneTitleRow = styled.div`
  flex: 1 1 260px;
  display: flex;
  align-items: center;
  gap: 4px 12px;
  flex-wrap: wrap;
  min-width: 0;
`;

export const PaneTitle = styled.h3`
  min-width: 0;
  max-width: 100%;
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: ${props => props.theme.textColor};
  &:focus {
    outline: none;
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
    border-radius: 2px;
  }
  /* No hover on phones: show the whole path */
  ${phone(css`
    white-space: normal;
    overflow-wrap: anywhere;
  `)}
`;

export const PaneCount = styled.span`
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: ${props => props.theme.textMuted};
`;

export const PaneSearch = styled(Search)`
  flex: 0 1 260px;
  ${phone(css`
    flex-basis: 100%;
  `)}
`;

/** Phones: Back gets its own row above the title */
export const BackRow = styled.div`
  flex: 1 0 100%;
  display: flex;
  margin-block: -6px -4px;
`;

export const BackToList = styled(QuietButton)`
  min-height: 44px;
  margin-inline-start: -8px;
  font-size: 13px;
  [dir='rtl'] & .anticon {
    transform: scaleX(-1);
  }
`;

export const CommentScroll = styled(Scroll)`
  padding: 0 24px 16px;
  ${phone(css`
    padding-inline: 16px;
  `)}
`;

export const MoreLink = styled.button`
  display: block;
  min-height: 36px;
  margin: 8px auto 0;
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  background: none;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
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
  ${phone(css`
    min-height: 44px;
  `)}
`;

/** `$flush`: inside the comments pane, which has its own side padding */
export const StateBox = styled.div<{ $flush?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: ${props => (props.$flush ? '20px 0' : '20px 16px')};
  font-size: 14px;
  color: ${props => props.theme.textMuted};
`;

export const SkeletonLine = styled.span<{ $w: string }>`
  display: block;
  height: 10px;
  width: ${props => props.$w};
  max-width: 100%;
  border-radius: 4px;
  background: ${props => props.theme.rowHover};
  box-shadow: inset 0 0 0 1px ${props => props.theme.dividerColor};
`;

export const SkeletonItem = styled.div<{ $flush?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: ${props => (props.$flush ? '14px 0' : '12px 16px')};
`;

/** Row action (Undo, Show more): a text link with a phone-sized touch area */
export const RowAction = styled(LinkButton)`
  ${touchArea};
`;

/** Delete stays quiet in a long list and turns red when it is about to act */
export const DeleteAction = styled(RowAction)`
  color: ${props => props.theme.textMuted};
  &:hover:not(:disabled),
  &:focus-visible,
  &:active {
    color: ${props => props.theme.errorColor};
  }
`;
