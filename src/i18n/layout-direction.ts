/**
 * Keeps the app's layout direction (left-to-right or right-to-left) in step
 * with the chosen language.
 *
 * React Native fixes the direction when the JavaScript bundle starts, so a
 * change only takes effect after a reload. We set the new direction, then
 * reload the app once (Expo's documented approach). A stored marker stops an
 * endless reload loop if a platform refuses the change.
 *
 * Expo Go is one such platform: it resets right-to-left settings whenever it
 * opens a project, so switching direction there works only sometimes. That is
 * a known Expo Go limit, not an app bug; development and store builds apply it.
 * https://docs.expo.dev/guides/localization/ ("Dynamically overriding RTL settings")
 */
import { reloadAppAsync } from 'expo';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { I18nManager } from 'react-native';

import {
  readStoredValue,
  removeStoredValue,
  STORAGE_KEYS,
  writeStoredValue,
} from '@/lib/local-storage';

import { isRightToLeft, type AppLanguage } from './languages';

export type LayoutDirectionResult = 'alreadyApplied' | 'reloading';

function isRunningInExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}

function reportDirectionNotApplied(language: AppLanguage): void {
  if (isRunningInExpoGo()) {
    console.warn(
      `Expo Go reset the layout direction, so "${language}" is shown without flipping it. ` +
        'This is an Expo Go limit; check right-to-left in a development build.',
    );
    return;
  }
  console.error(`Layout direction for "${language}" could not be applied after a reload`);
}

export async function applyLayoutDirection(language: AppLanguage): Promise<LayoutDirectionResult> {
  const shouldBeRightToLeft = isRightToLeft(language);
  if (I18nManager.isRTL === shouldBeRightToLeft) {
    await removeStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt);
    return 'alreadyApplied';
  }

  const previousAttempt = await readStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt);
  if (previousAttempt === language) {
    // We already reloaded for this language and the direction still didn't
    // change. Carry on in the wrong direction rather than reload forever.
    reportDirectionNotApplied(language);
    await removeStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt);
    return 'alreadyApplied';
  }

  await writeStoredValue(STORAGE_KEYS.layoutDirectionReloadAttempt, language);
  // allowRTL(false) also stops a phone set to Arabic from flipping the
  // English layout; forceRTL makes Arabic right-to-left on any phone.
  I18nManager.allowRTL(shouldBeRightToLeft);
  I18nManager.forceRTL(shouldBeRightToLeft);
  await reloadAppAsync('Layout direction changed with the app language');
  return 'reloading';
}
