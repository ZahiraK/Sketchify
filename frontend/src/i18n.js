import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import translationEN from './locales/en/translation.json';
import translationFR from './locales/fr/translation.json';
import translationES from './locales/es/translation.json';
import translationDE from './locales/de/translation.json';
import translationAR from './locales/ar/translation.json';
import adminEN from './locales/admin/en.json';
import adminFR from './locales/admin/fr.json';
import adminES from './locales/admin/es.json';
import adminDE from './locales/admin/de.json';
import adminAR from './locales/admin/ar.json';

const resources = {
  en: { translation: { ...translationEN, admin: adminEN } },
  fr: { translation: { ...translationFR, admin: adminFR } },
  es: { translation: { ...translationES, admin: adminES } },
  de: { translation: { ...translationDE, admin: adminDE } },
  ar: { translation: { ...translationAR, admin: adminAR } },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

const syncDocumentDirection = (lng) => {
  const code = (lng || i18n.language || 'en').slice(0, 2);
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = code;
};

syncDocumentDirection(i18n.language);
i18n.on('languageChanged', syncDocumentDirection);

export default i18n;
