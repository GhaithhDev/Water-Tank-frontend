/**
 * Switching between Arabic and English from any control (the Home pill, the
 * Settings row). With two languages, "switch" always means "the other one".
 */
import { useState } from 'react';

import { changeAppLanguage } from '@/i18n/app-language';
import type { AppLanguage } from '@/i18n/languages';
import { useAppLanguage } from '@/i18n/use-app-language';

function otherLanguage(language: AppLanguage): AppLanguage {
  return language === 'ar' ? 'en' : 'ar';
}

interface LanguageSwitch {
  currentLanguage: AppLanguage;
  nextLanguage: AppLanguage;
  /** True while the switch (and any reload it needs) is in progress. */
  isSwitching: boolean;
  switchLanguage: () => void;
}

export function useLanguageSwitch(): LanguageSwitch {
  const currentLanguage = useAppLanguage();
  const [isSwitching, setIsSwitching] = useState(false);
  const nextLanguage = otherLanguage(currentLanguage);

  const switchLanguage = () => {
    setIsSwitching(true);
    changeAppLanguage(nextLanguage)
      .catch((error: unknown) => {
        // Saving the choice failed (storage error); stay in the current language.
        console.error('Switching the app language failed', error);
      })
      .finally(() => {
        // Reached only when no reload happened (e.g. Expo Go ignored it).
        setIsSwitching(false);
      });
  };

  return { currentLanguage, nextLanguage, isSwitching, switchLanguage };
}
