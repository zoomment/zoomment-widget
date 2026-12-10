import styled, { keyframes } from 'styled-components';

const fadeIn = keyframes`
  0% { opacity: 0; }
  100% { opacity: 1; }
`;

export const FadeIn = styled.div`
  animation: ${fadeIn} 0.5s;
  /* Reduced motion: content shows at once, state changes without transitions */
  @media (prefers-reduced-motion: reduce) {
    &,
    & * {
      animation: none !important;
      transition: none !important;
    }
  }
`;

/** Base type for the whole widget: system UI, container for narrow-column rules */
export const Frame = styled.div`
  container-type: inline-size;
  /* Containment ignores content width: without this, a host column that sizes to its
     content (centred flex, float, inline-block, table cell) collapses the widget */
  width: 100%;
  box-sizing: border-box;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    sans-serif;
  font-size: 15px;
  line-height: 1.5;
  color: ${props => props.theme.textColor};
  text-align: start;
  /* Scoped to the widget: the host page keeps its own */
  &::selection,
  & *::selection {
    color: ${props => props.theme.textColor};
    background: ${props => props.theme.accentSelection};
  }
  & textarea,
  & input {
    caret-color: ${props => props.theme.accent};
  }
`;
