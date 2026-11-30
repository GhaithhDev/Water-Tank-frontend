/**
 * Choosing the app language: at startup (the saved choice, otherwise Arabic)
 * and when the user switches it in the app.
 */
import { readStoredValue, STORAGE_KEYS, writeStoredValue } from '@/lib/local-storage';

import { i18n, initI18n } from './i18n';
import { resolveStartLanguage, type AppLanguage } from './languages';
import { applyLayoutDirection, type LayoutDirectionResult } from './layout-direction';

/**
 * Picks the start language, makes sure the layout direction matches it and
 * initialises translations. Returns 'reloading' when the app is about to
 * reload to change direction; the caller should then render nothing.
 */
export async function setUpAppLanguage(): Promise<LayoutDirectionResult> {
  const language = resolveStartLanguage(await readStoredValue(STORAGE_KEYS.language));

  const direction = await applyLayoutDirection(language);
  if (direction === 'reloading') {
    return direction;
  }
  await initI18n(language);
  return direction;
}

/** Saves the user's choice, switches translations and flips the layout if needed. */
export async function changeAppLanguage(language: AppLanguage): Promise<void> {
  await writeStoredValue(STORAGE_KEYS.language, language);
  await i18n.changeLanguage(language);
  await applyLayoutDirection(language);
}
