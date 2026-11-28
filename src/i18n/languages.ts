/**
 * The languages the app supports and how the starting language is chosen.
 * Pure functions only, so they are easy to test.
 */

export const SUPPORTED_LANGUAGES = ['ar', 'en'] as const;

export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** Used when neither a saved choice nor the phone's languages match. */
export const FALLBACK_LANGUAGE: AppLanguage = 'en';

const RIGHT_TO_LEFT_LANGUAGES: readonly AppLanguage[] = ['ar'];

export function isAppLanguage(value: unknown): value is AppLanguage {
  return SUPPORTED_LANGUAGES.some((language) => language === value);
}

export function isRightToLeft(language: AppLanguage): boolean {
  return RIGHT_TO_LEFT_LANGUAGES.includes(language);
}

/**
 * The language to start in: the user's saved choice if valid, otherwise the
 * first of the phone's preferred languages that we support (in the phone's
 * order of preference), otherwise English.
 *
 * @param savedLanguage the value stored by a previous language switch, if any
 * @param deviceLanguageCodes ISO 639-1 codes from the phone, most preferred first
 */
export function resolveStartLanguage(
  savedLanguage: string | null,
  deviceLanguageCodes: readonly (string | null)[],
): AppLanguage {
  if (isAppLanguage(savedLanguage)) {
    return savedLanguage;
  }
  const deviceMatch = deviceLanguageCodes.find(isAppLanguage);
  return deviceMatch ?? FALLBACK_LANGUAGE;
}
