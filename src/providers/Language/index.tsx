import React, { useEffect } from 'react';
import i18n from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import en from 'locales/en.json';
import hy from 'locales/hy.json';
import hyw from 'locales/hyw.json';
import ru from 'locales/ru.json';
import zh from 'locales/zh.json';
import es from 'locales/es.json';
import ar from 'locales/ar.json';

const resources = {
  en: { translation: en },
  hy: { translation: hy },
  hyw: { translation: hyw },
  ru: { translation: ru },
  zh: { translation: zh },
  es: { translation: es },
  ar: { translation: ar }
};

// Initialise with the host's data-language right away (resources are bundled, so
// init is synchronous) to avoid a flash of English before the effect runs.
const getInitialLanguage = () => {
  try {
    return document.getElementById('zoomment')?.getAttribute('data-language') || 'en';
  } catch {
    return 'en';
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  keySeparator: false,
  interpolation: {
    escapeValue: false
  }
});

type Props = {
  children: React.ReactNode;
  language: string | null;
};

export default function LanguageProvider(props: Props) {
  useEffect(() => {
    const next = props.language || 'en';
    if (i18n.language !== next) {
      i18n.changeLanguage(next);
    }
  }, [props.language]);

  return (
    <I18nextProvider i18n={i18n}>
      <div dir={i18n.dir(props.language || 'en')}>{props.children}</div>
    </I18nextProvider>
  );
}
