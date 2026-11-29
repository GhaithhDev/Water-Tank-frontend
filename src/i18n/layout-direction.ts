/**
 * Keeps the app's layout direction (left-to-right or right-to-left) in step
 * with the chosen language.
 *
 * React Native fixes the direction when the JavaScript bundle starts, so a
 * change only takes effect after a reload. We set the new direction and ask
 * for a reload (Expo's documented approach). Reloading is best effort: if the
 * app is still running after a grace period, the platform ignored the request,
 * so we carry on in the current direction instead of waiting forever. A
 * stored marker remembers the failed attempt, so later launches don't retry
 * (and wait) every time; an explicit language switch always tries again.
 *
 * Expo Go is a platform that ignores or undoes this: it resets right-to-left
 * settings whenever it opens a project. That is a known Expo Go limit, not an
 * app bug; development and store builds apply the direction.
 * https://docs.expo.dev/guides/localization/ ("Dynamically overriding RTL settings")
 */
import { isRunningInExpoGo, reloadAppAsync } from 'expo';
import { I18nManager } from 'react-native';

import {
  readStoredValue,
  removeStoredValue,
  STORAGE_KEYS,
  writeStoredValue,
} from '@/lib/local-storage';

import { isRightToLeft, type AppLanguage } from './languages';

/**
 * How long to wait for a requested reload before assuming it was ignored, in
 * ms. A reload normally replaces the running app within a second.
 */
export const RELOAD_GRACE_PERIOD_MS = 3000;

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function reportDirectionNotApplied(language: AppLanguage): void {
  if (isRunningInExpoGo()) {
    console.warn(
      `Expo Go reset the layout direction, so "${language}" is shown without flipping it. ` +
        'This is an Expo Go limit; check right-to-left in a development build.',
    );
    return;
  }
  console.error(`Layout direction for "${language}" could not be applied with a reload`);
}

async function requestReload(): Promise<void> {
  // Some platforms never settle this promise when they ignore the request.
  void reloadAppAsync('Layout direction changed with the app language').catch((error: unknown) => {
    console.error('Reloading to change layout direction failed', error);
  });
  await wait(RELOAD_GRACE_PERIOD_MS);
}

/**
 * Makes the layout direction match `language`, reloading the app if needed.
 * Resolves when the app should carry on rendering: either the direction
 * already matched, or the reload didn't happen (and was reported).
 */
export async function applyLayoutDirection(language: AppLanguage): Promise<void> {
  const shouldBeRightToLeft = isRightToLeft(language);
  if (I18nManager.isRTL === shouldBeRightToLeft) {
    await removeStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt);
    return;
  }

  const failedAttempt = await readStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt);
  if (failedAttempt === language) {
    reportDirectionNotApplied(language);
    return;
  }

  await writeStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt, language);
  // allowRTL(false) also stops a phone set to Arabic from flipping the
  // English layout; forceRTL makes Arabic right-to-left on any phone.
  I18nManager.allowRTL(shouldBeRightToLeft);
  I18nManager.forceRTL(shouldBeRightToLeft);
  await requestReload();
  // Still running: the reload was ignored.
  reportDirectionNotApplied(language);
}

/** Lets an explicit language switch try the reload again after a failed one. */
export function forgetFailedDirectionChange(): Promise<void> {
  return removeStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt);
}
