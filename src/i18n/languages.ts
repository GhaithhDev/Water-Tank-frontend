/**
 * The languages the app supports and how the starting language is chosen.
 * Arabic is the app's main language: it is used until the user picks
 * English, whatever language the phone is set to.
 * Pure functions only, so they are easy to test.
 */

export const SUPPORTED_LANGUAGES = ['ar', 'en'] as const;

export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** The main language: shown on first launch and when a translation is missing. */
export const DEFAULT_LANGUAGE: AppLanguage = 'ar';

const RIGHT_TO_LEFT_LANGUAGES: readonly AppLanguage[] = ['ar'];

export function isAppLanguage(value: unknown): value is AppLanguage {
  return SUPPORTED_LANGUAGES.some((language) => language === value);
}

export function isRightToLeft(language: AppLanguage): boolean {
  return RIGHT_TO_LEFT_LANGUAGES.includes(language);
}

/**
 * The language to start in: the user's saved choice if valid, otherwise
 * Arabic.
 *
 * @param savedLanguage the value stored by a previous language switch, if any
 */
export function resolveStartLanguage(savedLanguage: string | null): AppLanguage {
  return isAppLanguage(savedLanguage) ? savedLanguage : DEFAULT_LANGUAGE;
}
