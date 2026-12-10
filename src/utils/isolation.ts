import { createGlobalStyle } from 'styled-components';
import type { StylisPlugin } from 'styled-components';

/**
 * Isolation from the host page's CSS.
 *
 * The widget is not in an iframe or shadow root, so host rules such as
 * `.entry-content p { margin: 2em 0 }`, `button { text-transform: uppercase }` or
 * `ul li::before { content: "→" }` match its elements. Two layers keep them out:
 *
 * 1. Defaults: every element of the widget is reverted to the browser's own styles
 *    (`all: revert`) by a rule weighing two IDs, which outranks practically any host
 *    selector. Whatever the widget does not style itself looks like browser default,
 *    not like the host theme.
 * 2. Weight: this stylis plugin adds three IDs to every selector of the widget's own
 *    styled-components, so they outrank the defaults (and the host) while keeping
 *    their order among themselves.
 *
 * Only `!important` host rules can still get through.
 *
 * Specificity ladder: host (usually 0-1 IDs) < defaults (2 IDs) < icon base (2 IDs +
 * class) < root inherited values (3 IDs) < widget components (3 IDs + class).
 */

/** Matches every element (no element has the id "z_"), adding one ID of weight */
const ID = ':not(#z_)';
const BOOST = `${ID}${ID}${ID}`;

/** Roots: the host's container and the dashboard dialog portalled to <body> */
export const DIALOG_ROOT_ID = 'zoomment-dialog';
const ROOTS = ['#zoomment', `#${DIALOG_ROOT_ID}`];

// Keyframe steps are selectors to stylis too; they must stay as they are
const KEYFRAME_STEP = /^\s*(from|to|[\d.]+%)\s*$/;

const isolateSelectors = (context: number, _content: string, selectors: string[]) => {
  if (context !== 2) return undefined;
  for (let i = 0; i < selectors.length; i++) {
    const selector = selectors[i];
    if (
      !selector ||
      selector[0] === '@' ||
      KEYFRAME_STEP.test(selector) ||
      // Already weighed on purpose (the defaults below)
      selector.includes(ID)
    )
      continue;
    // Descendant of any element: the widget's roots always have <body>/<div> above them
    selectors[i] = `${BOOST} ${selector}`;
  }
  return undefined;
};

Object.defineProperty(isolateSelectors, 'name', { value: 'zoommentIsolateSelectors' });

// stylis v3 calls plugins as (context, content, selectors, ...); the published type lists another order
export const isolationPlugin = isolateSelectors as unknown as StylisPlugin;

const each = (suffix: string) => ROOTS.map(root => `${root}${suffix}`).join(',\n');

/**
 * Browser defaults inside the widget. SVG and its shapes are left out: `all: revert`
 * would drop their presentation attributes (width, fill, even a path's `d`).
 */
export const IsolationStyle = createGlobalStyle`
  ${each(` *${ID}:not(svg):not(path)`)},
  ${each(` *${ID}::before`)},
  ${each(` *${ID}::after`)},
  ${each(` *${ID}::placeholder`)},
  #${DIALOG_ROOT_ID}${ID} {
    all: revert;
  }

  /* Inherited properties start from defaults too, not from the host's text (weighed
     above the defaults, below the components) */
  #zoomment > *${ID}${ID},
  #${DIALOG_ROOT_ID}${ID}${ID} {
    font-family:
      system-ui,
      -apple-system,
      'Segoe UI',
      Roboto,
      sans-serif;
    font-size: 15px;
    color: ${({ theme }) => (theme as { textColor?: string }).textColor};
    font-style: normal;
    font-variant: normal;
    font-weight: 400;
    font-stretch: normal;
    font-kerning: auto;
    font-feature-settings: normal;
    letter-spacing: normal;
    word-spacing: normal;
    text-transform: none;
    text-indent: 0;
    text-shadow: none;
    text-align: start;
    text-rendering: auto;
    white-space: normal;
    word-break: normal;
    overflow-wrap: normal;
    hyphens: manual;
    line-height: 1.5;
    list-style: disc outside none;
    visibility: visible;
    cursor: auto;
  }

  /* Icons: the size and fill their attributes ask for, whatever the host says about svg */
  ${each(` svg${ID}`)} {
    display: inline-block;
    width: 1em;
    height: 1em;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
    fill: currentColor;
    box-sizing: content-box;
    overflow: hidden;
    vertical-align: baseline;
  }

  /* @ant-design/icons base styles, which the defaults above outrank */
  ${each(` .anticon${ID}`)} {
    display: inline-flex;
    align-items: center;
    color: inherit;
    font-style: normal;
    line-height: 0;
    text-align: center;
    text-transform: none;
    vertical-align: -0.125em;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  ${each(` .anticon${ID} > *`)} {
    line-height: 1;
  }
`;
