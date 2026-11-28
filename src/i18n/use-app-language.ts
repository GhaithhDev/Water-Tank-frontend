import { useTranslation } from 'react-i18next';

import { FALLBACK_LANGUAGE, isAppLanguage, type AppLanguage } from './languages';

/** The language the app is currently showing. */
export function useAppLanguage(): AppLanguage {
  const { i18n } = useTranslation();
  return isAppLanguage(i18n.language) ? i18n.language : FALLBACK_LANGUAGE;
}
