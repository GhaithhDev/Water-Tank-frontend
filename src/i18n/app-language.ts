/**
 * Choosing the app language: at startup (the saved choice, otherwise Arabic)
 * and when the user switches it in the app.
 */
import { readStoredValue, STORAGE_KEYS, writeStoredValue } from '@/lib/local-storage';

import { i18n, initI18n } from './i18n';
import { resolveStartLanguage, type AppLanguage } from './languages';
import { applyLayoutDirection, forgetFailedDirectionChange } from './layout-direction';

/**
 * Picks the start language, makes sure the layout direction matches it (which
 * may reload the app) and initialises translations.
 */
export async function setUpAppLanguage(): Promise<void> {
  const language = resolveStartLanguage(await readStoredValue(STORAGE_KEYS.language));
  await applyLayoutDirection(language);
  await initI18n(language);
}

/** Saves the user's choice, switches translations and flips the layout if needed. */
export async function changeAppLanguage(language: AppLanguage): Promise<void> {
  await writeStoredValue(STORAGE_KEYS.language, language);
  await i18n.changeLanguage(language);
  await forgetFailedDirectionChange();
  await applyLayoutDirection(language);
}
