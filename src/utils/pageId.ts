// The page id (hostname + pathname) keys comments, reactions and page views.
//
// Multilingual sites often serve the same page under a language prefix
// (example.com/en/post, example.com/fr/post). With data-ignore-language on the
// #zoomment element, that leading segment is dropped so every translation
// shares one thread (example.com/post):
//   data-ignore-language="true"      strip a leading ISO 639-1 code: en, fr, pt-BR, zh-Hant
//   data-ignore-language="en,fr,hyw" strip only these exact codes (case-insensitive)

export const IGNORE_LANGUAGE_ATTR = 'data-ignore-language';

// ISO 639-1 (two-letter) language codes. Checked against this list, not just
// "any two letters", so sections like /ai, /ui, /go or /js are left alone.
const ISO_639_1 = new Set(
  (
    'aa ab ae af ak am an ar as av ay az ba be bg bi bm bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu'
  ).split(' ')
);

// Language, then optional script/region subtags (pt-BR, zh-Hant-TW, es-419, en_US)
const LANGUAGE_TAG = /^([a-z]{2})(?:[-_](?:[a-z]{4}|[a-z]{2}|\d{3}))*$/;

const isLanguageSegment = (segment: string, setting: string) => {
  const lower = segment.toLowerCase();
  if (setting === 'true') {
    const match = LANGUAGE_TAG.exec(lower);
    return !!match && ISO_639_1.has(match[1]);
  }
  return setting
    .split(',')
    .map(code => code.trim())
    .filter(Boolean)
    .includes(lower);
};

/** Removes the leading language segment from `pathname` when it matches `setting`. */
export const stripLanguage = (pathname: string, setting: string | null | undefined) => {
  const value = setting?.trim().toLowerCase();
  if (!value || value === 'false') return pathname;
  const match = /^\/([^/]+)(\/.*)?$/.exec(pathname);
  if (!match || !isLanguageSegment(match[1], value)) return pathname;
  return match[2] || '/';
};

export const getWidgetElement = () => document.getElementById('zoomment');

export const getPageId = () => {
  const setting = getWidgetElement()?.getAttribute(IGNORE_LANGUAGE_ATTR);
  return `${window.location.hostname}${stripLanguage(window.location.pathname, setting)}`;
};
