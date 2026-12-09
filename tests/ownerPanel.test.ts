import { describe, it, expect } from 'vitest';
import i18n from 'i18next';
// Initializes i18next like the widget does before the panel can be opened
import '../src/providers/Language';

describe('owner panel chunk', () => {
  it('lazy import resolves to the panel component and registers its translations', async () => {
    const { loadOwnerPanel } = await import('../src/components/OwnerPanelHost');
    const mod = await loadOwnerPanel();
    expect(typeof mod.default).toBe('function');
    expect(i18n.getResource('en', 'translation', 'ADMIN_TITLE')).toBe('Site dashboard');
    expect(i18n.getResource('ru', 'translation', 'TAB_PAGES')).toBe('Страницы');
  });

  it('admin locale files have the same keys in every language', async () => {
    const { ADMIN_RESOURCES } = await import('../src/admin/i18n');
    const en = Object.keys(ADMIN_RESOURCES.en).sort();
    for (const lang of Object.keys(ADMIN_RESOURCES)) {
      expect(Object.keys(ADMIN_RESOURCES[lang]).sort()).toEqual(en);
    }
  });
});

describe('main locale files', () => {
  it('have the same keys in every language', async () => {
    const langs = ['en', 'es', 'ru', 'hy', 'hyw', 'zh', 'ar'];
    const files = await Promise.all(langs.map(l => import(`../src/locales/${l}.json`)));
    const keys = (m: any) => Object.keys(m.default || m).filter(k => k !== 'default').sort();
    const en = keys(files[0]);
    files.forEach(f => expect(keys(f)).toEqual(en));
  });
});
