const NAMED: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' '
};

const ENTITY_RE = /&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g;

/**
 * Decodes HTML entities in text stored escaped by the server.
 * The result must be rendered as React text (never via innerHTML).
 */
export const decodeEntities = (value: string | null | undefined): string => {
  if (!value) return value === undefined || value === null ? '' : value;
  if (value.indexOf('&') === -1) return value;

  return value.replace(ENTITY_RE, (match, entity: string) => {
    if (entity[0] === '#') {
      const isHex = entity[1] === 'x' || entity[1] === 'X';
      const code = parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      if (!isFinite(code) || code < 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    const named = NAMED[entity.toLowerCase()];
    return named !== undefined ? named : match;
  });
};
