import i18n from 'i18next';
import en from '../locales/admin/en.json';
import es from '../locales/admin/es.json';
import ru from '../locales/admin/ru.json';
import hy from '../locales/admin/hy.json';
import hyw from '../locales/admin/hyw.json';
import zh from '../locales/admin/zh.json';
import ar from '../locales/admin/ar.json';

// Owner-panel strings ship with the lazy chunk so regular visitors don't download them.
export const ADMIN_RESOURCES: Record<string, Record<string, string>> = {
  en,
  es,
  ru,
  hy,
  hyw,
  zh,
  ar
};

export const registerAdminTranslations = () => {
  Object.keys(ADMIN_RESOURCES).forEach(lang => {
    i18n.addResourceBundle(lang, 'translation', ADMIN_RESOURCES[lang], true, false);
  });
};

registerAdminTranslations();
