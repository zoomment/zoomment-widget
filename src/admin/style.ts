import styled from 'styled-components';

export const Panel = styled.div`
  width: 100%;
  max-width: 720px;
  max-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 10px;
  box-sizing: border-box;
  text-align: start;
  font-size: 13px;
  line-height: 1.45;
  letter-spacing: 0.2px;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.panelBackground};
  border: 1px solid ${props => props.theme.borderColor};
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  outline: none;
  @media (max-width: 560px) {
    max-height: calc(100vh - 16px);
  }
`;

export const Header = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px 10px;
`;

export const HeaderText = styled.div`
  flex: 1;
  min-width: 0;
`;

export const Title = styled.h2`
  margin: 0;
  padding: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0;
  color: ${props => props.theme.textColor};
`;

export const Domain = styled.div`
  font-size: 12px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  unicode-bidi: isolate;
  text-align: start;
  color: ${props => props.theme.textMuted};
`;

export const HeaderLink = styled.a`
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  color: ${props => props.theme.linkColor};
  &:hover {
    text-decoration: underline;
    color: ${props => props.theme.linkColorHover};
  }
`;

export const CloseButton = styled.button`
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  margin: 0;
  padding: 0;
  cursor: pointer;
  font-size: 14px;
  border-radius: 6px;
  background: transparent;
  color: ${props => props.theme.textMuted};
  &:hover {
    color: ${props => props.theme.textColor};
    background: ${props => props.theme.inputBackground};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.linkColorHover};
  }
`;

export const TabList = styled.div`
  flex-shrink: 0;
  display: flex;
  gap: 4px;
  padding: 0 12px;
  overflow-x: auto;
  border-bottom: 1px solid ${props => props.theme.borderColor};
`;

export const Tab = styled.button<{ $active: boolean }>`
  margin: 0 0 -1px;
  padding: 8px 10px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  white-space: nowrap;
  background: none;
  border: none;
  border-bottom: 2px solid ${props => (props.$active ? props.theme.linkColor : 'transparent')};
  color: ${props => (props.$active ? props.theme.linkColor : props.theme.textMuted)};
  &:hover {
    color: ${props => (props.$active ? props.theme.linkColor : props.theme.textColor)};
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.linkColorHover};
    outline-offset: -2px;
    border-radius: 4px;
  }
`;

export const Body = styled.div`
  flex: 1 1 auto;
  min-height: 160px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px;
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 0;
  border-bottom: 1px solid ${props => props.theme.borderColor};
  &:first-child {
    padding-top: 0;
  }
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

export const SectionTitle = styled.h3`
  margin: 0;
  padding: 0;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0;
  color: ${props => props.theme.textColor};
`;

export const Center = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 120px;
  color: ${props => props.theme.textMuted};
`;

export const Summary = styled.div`
  font-size: 12px;
  margin-bottom: 10px;
  color: ${props => props.theme.textMuted};
`;

export const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Item = styled.li`
  margin: 0;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-bottom: 1px solid ${props => props.theme.borderColor};
  &:first-child {
    padding-top: 0;
  }
`;

export const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
  font-size: 12px;
  color: ${props => props.theme.textMuted};
`;

export const Author = styled.span`
  font-weight: 700;
  unicode-bidi: isolate;
  color: ${props => props.theme.textColor};
  word-break: break-word;
`;

export const Ltr = styled.span`
  direction: ltr;
  unicode-bidi: isolate;
  word-break: break-all;
`;

export const Badge = styled.span`
  font-size: 11px;
  padding: 0 6px;
  border-radius: 4px;
  background: ${props => props.theme.inputBackground};
  color: ${props => props.theme.textMuted};
`;

export const CommentBody = styled.div`
  /* Direction follows the comment's own text (e.g. English in an RTL panel) */
  unicode-bidi: plaintext;
  text-align: start;
  font-size: 14px;
  line-height: 1.5;
  word-wrap: anywhere;
  white-space: pre-wrap;
  color: ${props => props.theme.textColor};
`;

export const ItemFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 12px;
  font-size: 12px;
`;

export const PageLink = styled.a`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  direction: ltr;
  unicode-bidi: isolate;
  color: ${props => props.theme.linkColor};
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
`;

export const PageText = styled.span`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  direction: ltr;
  unicode-bidi: isolate;
  color: ${props => props.theme.textMuted};
`;

export const ConfirmBox = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12px;
  background: ${props => props.theme.errorBackground};
`;

export const PageRow = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid ${props => props.theme.borderColor};
  font-size: 13px;
`;

export const PageId = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  direction: ltr;
  unicode-bidi: plaintext;
  text-align: start;
`;

export const Count = styled.span`
  flex-shrink: 0;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
`;

export const TagRow = styled.div`
  display: flex;
  gap: 8px;
  > input {
    flex: 1;
    font-family: Menlo, Consolas, monospace;
    font-size: 12px;
    direction: ltr;
  }
`;

export const Notice = styled.div`
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 13px;
  color: ${props => props.theme.textColor};
  background: ${props => props.theme.inputBackground};
  border-inline-start: 3px solid ${props => props.theme.linkColor};
`;

export const Code = styled.code`
  font-family: Menlo, Consolas, monospace;
  font-size: 12px;
  direction: ltr;
  unicode-bidi: isolate;
`;
