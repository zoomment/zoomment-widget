import styled, { css, keyframes } from 'styled-components';
import { phone } from '../components/OwnerPanelHost/style';
import { UNDO_MS } from './model';
import { QuietButton, SecondaryButton, TextInput } from '../components/ui/style';

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;

export const Pill = styled.span`
  display: inline-block;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.6;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  color: ${props => props.theme.pillColor};
  background: ${props => props.theme.pillBackground};
`;

/* ---------- Comments ---------- */

export const Comments = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

/* Avatar in a gutter, then the comment; the rule between rows starts at the text column */
export const CommentItem = styled.li<{ $removed?: boolean }>`
  margin: 0;
  padding: 14px 0 0;
  display: flex;
  gap: 12px;
  &:last-child > div {
    border-bottom: none;
  }
  [data-dim] {
    transition: opacity 0.2s ease-out;
    opacity: ${props => (props.$removed ? 0.4 : 1)};
  }
`;

export const CommentMain = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-bottom: 14px;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
`;

/** Initial of the author: marks where each comment starts */
export const Avatar = styled.span`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  user-select: none;
  color: ${props => props.theme.textMuted};
  background: ${props => props.theme.paneBackground};
  box-shadow: inset 0 0 0 1px ${props => props.theme.dividerColor};
`;

/* Actions stay at the top end of every row; the details wrap beside them */
export const Meta = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 2px 8px;
  font-size: 12px;
  color: ${props => props.theme.textMuted};
`;

/* Who and when on the first line, the email under it */
export const MetaInfo = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
`;

export const Byline = styled.span`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
`;

export const DangerOutline = styled(SecondaryButton)`
  color: ${props => props.theme.errorColor};
`;

export const Author = styled.span`
  font-size: 14px;
  font-weight: 600;
  unicode-bidi: isolate;
  word-break: break-word;
  color: ${props => props.theme.textColor};
`;

export const Ltr = styled.span`
  direction: ltr;
  unicode-bidi: isolate;
  word-break: break-all;
`;

/* A label, not a control: no border, so it is not mistaken for a button */
export const Tag = styled.span`
  font-size: 11px;
  font-weight: 600;
  line-height: 1.6;
  padding: 0 6px;
  border-radius: 4px;
  color: ${props => props.theme.textMuted};
  background: ${props => props.theme.rowHover};
`;

/** `$clamp`: long comments show their first lines until expanded */
export const CommentBody = styled.div<{ $clamp?: number }>`
  /* Text keeps its own direction (dir=auto) but aligns with the dashboard's side */
  text-align: left;
  [dir='rtl'] & {
    text-align: right;
  }
  font-size: 14px;
  line-height: 1.5;
  max-width: 70ch;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  color: ${props => props.theme.textColor};
  ${props =>
    props.$clamp &&
    css`
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: ${props.$clamp};
      overflow: hidden;
    `}
`;

/* The page a comment belongs to (All comments): metadata, marked with a page icon */
export const CommentFoot = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
  color: ${props => props.theme.textMuted};
  > .anticon {
    flex: 0 0 auto;
    font-size: 12px;
  }
`;

export const PageLink = styled.a`
  display: inline-block;
  min-width: 1.5em;
  padding-block: 2px;
  /* Phones: a 44px touch area (the link clips its text, so no overlay) */
  ${phone(css`
    min-width: 44px;
    padding-block: 13px;
    margin-block: -11px;
  `)}
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  direction: ltr;
  unicode-bidi: isolate;
  font-size: 12px;
  text-decoration: none;
  text-underline-offset: 2px;
  color: ${props => props.theme.pillColor};
  &:hover {
    text-decoration: underline;
  }
  &:focus-visible {
    outline: 2px solid ${props => props.theme.focusRing};
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

/** Muted page reference under a comment; turns link blue on hover */
export const FootLink = styled(PageLink)`
  color: ${props => props.theme.textMuted};
  &:hover {
    color: ${props => props.theme.pillColor};
  }
`;

export const PageText = styled.span`
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  direction: ltr;
  unicode-bidi: isolate;
`;

export const FootActions = styled.span`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-inline-start: auto;
  white-space: nowrap;
  ${phone(css`
    gap: 16px;
  `)}
`;

const drain = keyframes`
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
`;

/** The undo window running out, under a deleted comment */
export const UndoTimer = styled.span`
  display: block;
  height: 2px;
  margin-top: 4px;
  border-radius: 1px;
  background: ${props => props.theme.fieldBorder};
  transform-origin: left;
  [dir='rtl'] & {
    transform-origin: right;
  }
  animation: ${drain} ${UNDO_MS}ms linear forwards;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/* ---------- Loading / error ---------- */

export const SkeletonBar = styled.span<{ $w: string }>`
  display: block;
  height: 10px;
  width: ${props => props.$w};
  max-width: 100%;
  border-radius: 4px;
  background: ${props => props.theme.rowHover};
  box-shadow: inset 0 0 0 1px ${props => props.theme.dividerColor};
`;

export const Status = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 16px 0;
`;

/* ---------- Settings / connect ---------- */

export const Section = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 14px 0;
  border-bottom: 1px solid ${props => props.theme.dividerColor};
  &:last-child {
    border-bottom: none;
  }
`;

export const SectionText = styled.div`
  flex: 1 1 16em;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const SectionTitle = styled.h3`
  margin: 0;
  padding: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0;
  color: ${props => props.theme.textColor};
`;

export const Step = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1 1 100%;
  min-width: 0;
`;

export const StepTitle = styled.div`
  display: flex;
  gap: 8px;
  font-size: 13px;
  > b {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: ${props => props.theme.textMuted};
  }
`;

export const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  > input {
    flex: 1 1 220px;
    direction: ltr;
  }
`;

export const TagInput = styled(TextInput)`
  font-family: Menlo, Consolas, monospace;
  font-size: 12px;
`;

export const Code = styled.code`
  font-family: Menlo, Consolas, monospace;
  font-size: 12px;
  direction: ltr;
  unicode-bidi: isolate;
`;

export const Notice = styled.div`
  padding: 14px 0;
  font-size: 13px;
  color: ${props => props.theme.textColor};
`;

export const DomainText = styled.span`
  font-size: 12px;
  font-weight: 400;
  color: ${props => props.theme.textMuted};
  direction: ltr;
  unicode-bidi: isolate;
  margin-inline-start: 8px;
`;

export const ConfirmBox = styled.div`
  flex: 1 1 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 12px;
  background: ${props => props.theme.errorBackground};
`;

export const BackButton = styled(QuietButton)`
  margin-inline-start: -8px;
  [dir='rtl'] & .anticon {
    transform: scaleX(-1);
  }
`;
