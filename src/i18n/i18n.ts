/**
 * The single i18next instance the app translates with. Translations are
 * bundled JSON, so initialising does no network or disk work.
 */
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LANGUAGE, type AppLanguage } from './languages';
import ar from './locales/ar.json';
import en from './locales/en.json';

export const i18n = createInstance();

export async function initI18n(language: AppLanguage): Promise<void> {
  await i18n.use(initReactI18next).init({
    lng: language,
    fallbackLng: DEFAULT_LANGUAGE,
    resources: {
      ar: { translation: ar },
      en: { translation: en },
    },
    // React already escapes text it renders.
    interpolation: { escapeValue: false },
    // Fail loudly in development when a key is missing in the current language.
    saveMissing: __DEV__,
    missingKeyHandler: (languages, _namespace, key) => {
      console.error(`Missing translation "${key}" for ${languages.join(', ')}`);
    },
    returnNull: false,
    // Translations are bundled and ready before the first screen renders, so
    // nothing needs to suspend. Suspending only happened when a hot reload in
    // development replaced this module, and froze the screen.
    react: { useSuspense: false },
  });
}
