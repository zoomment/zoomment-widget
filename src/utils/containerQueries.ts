import type { StylisPlugin } from 'styled-components';

/**
 * styled-components v5 compiles CSS with stylis v3, which does not know `@container`:
 * it drops the selector inside the block, so the browser discards the rule. This plugin
 * hands `@container` to stylis as a marked `@media` (which it nests correctly) and
 * turns the marker back into `@container` in the output.
 */
const MARK = '@media zoomment-container';

const containerQueries = (context: number, content: string, selectors: string[]) => {
  if (context === -1) return content.replace(/@container\b/g, MARK);
  if (context === 3 && selectors[0]?.startsWith(MARK)) {
    selectors[0] = selectors[0].replace(MARK, '@container');
  }
  if (context === -2) return content.split(MARK).join('@container');
  return undefined;
};

Object.defineProperty(containerQueries, 'name', { value: 'zoommentContainerQueries' });

// stylis v3 calls plugins as (context, content, selectors, ...); the published type lists another order
export default containerQueries as unknown as StylisPlugin;
