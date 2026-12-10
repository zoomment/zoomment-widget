import { describe, it, expect, afterEach, vi } from 'vitest';
import { stripLanguage, getPageId } from '../src/utils/pageId';
import { onPageChange } from '../src/utils/urlChange';

describe('stripLanguage', () => {
  it('leaves the path alone when the setting is off', () => {
    expect(stripLanguage('/en/post', null)).toBe('/en/post');
    expect(stripLanguage('/en/post', '')).toBe('/en/post');
    expect(stripLanguage('/en/post', 'false')).toBe('/en/post');
  });

  it('strips a leading language code with "true"', () => {
    expect(stripLanguage('/en/post', 'true')).toBe('/post');
    expect(stripLanguage('/pt-BR/blog/a', 'true')).toBe('/blog/a');
    expect(stripLanguage('/zh-Hant-TW/a', 'true')).toBe('/a');
    expect(stripLanguage('/es-419/a/', 'true')).toBe('/a/');
    expect(stripLanguage('/en_US/a', 'true')).toBe('/a');
    expect(stripLanguage('/en', 'true')).toBe('/');
    expect(stripLanguage('/en/', 'true')).toBe('/');
  });

  it('keeps segments that are not language codes with "true"', () => {
    expect(stripLanguage('/blog/en', 'true')).toBe('/blog/en');
    expect(stripLanguage('/faq', 'true')).toBe('/faq');
    expect(stripLanguage('/post', 'true')).toBe('/post');
    expect(stripLanguage('/', 'true')).toBe('/');
    // two letters, but not ISO 639-1 language codes
    expect(stripLanguage('/ai', 'true')).toBe('/ai');
    expect(stripLanguage('/ui/button', 'true')).toBe('/ui/button');
    expect(stripLanguage('/go/x', 'true')).toBe('/go/x');
    expect(stripLanguage('/js/post', 'true')).toBe('/js/post');
    expect(stripLanguage('/xx-YY/post', 'true')).toBe('/xx-YY/post');
  });

  it('accepts the on/off values in any case', () => {
    expect(stripLanguage('/en/post', 'True')).toBe('/post');
    expect(stripLanguage('/en/post', ' TRUE ')).toBe('/post');
    expect(stripLanguage('/en/post', 'FALSE')).toBe('/en/post');
  });

  it('strips only listed codes, case-insensitively', () => {
    expect(stripLanguage('/hyw/post', 'en, hy, hyw')).toBe('/post');
    expect(stripLanguage('/EN/post', 'en,fr')).toBe('/post');
    expect(stripLanguage('/de/post', 'en,fr')).toBe('/de/post');
    expect(stripLanguage('/en-US/post', 'en,fr')).toBe('/en-US/post');
    expect(stripLanguage('/en-US/post', 'en-us,fr')).toBe('/post');
  });
});

describe('getPageId', () => {
  afterEach(() => {
    document.getElementById('zoomment')?.remove();
    window.history.replaceState(null, '', '/');
  });

  it('reads data-ignore-language from the widget element', () => {
    window.history.replaceState(null, '', '/fr/post?x=1');
    expect(getPageId()).toBe(`${window.location.hostname}/fr/post`);

    const el = document.createElement('div');
    el.id = 'zoomment';
    el.setAttribute('data-ignore-language', 'true');
    document.body.appendChild(el);
    expect(getPageId()).toBe(`${window.location.hostname}/post`);
  });

  it('reports a page change when data-ignore-language changes after load', async () => {
    window.history.replaceState(null, '', '/fr/post');
    const el = document.createElement('div');
    el.id = 'zoomment';
    document.body.appendChild(el);

    const callback = vi.fn();
    const unsubscribe = onPageChange(callback, 0);
    el.setAttribute('data-ignore-language', 'true');
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(callback).toHaveBeenCalledWith(`${window.location.hostname}/post`);

    // switching language versions is no longer a page change
    window.history.pushState(null, '', '/en/post');
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(callback).toHaveBeenCalledTimes(1);
    unsubscribe();
  });
});
