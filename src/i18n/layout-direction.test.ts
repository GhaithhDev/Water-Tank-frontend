import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo, reloadAppAsync } from 'expo';
import { I18nManager } from 'react-native';

import { STORAGE_KEYS } from '@/lib/local-storage';

import {
  applyLayoutDirection,
  forgetFailedDirectionChange,
  RELOAD_GRACE_PERIOD_MS,
} from './layout-direction';

jest.mock('expo', () => ({
  // A platform that ignores the reload: the promise never settles.
  reloadAppAsync: jest.fn(() => new Promise(() => undefined)),
  isRunningInExpoGo: jest.fn(() => false),
}));

function setCurrentDirection(isRightToLeft: boolean): void {
  Object.defineProperty(I18nManager, 'isRTL', { value: isRightToLeft, configurable: true });
}

/** Runs applyLayoutDirection past the reload grace period. */
async function applyAndWaitOutReload(language: 'ar' | 'en'): Promise<void> {
  const applying = applyLayoutDirection(language);
  await jest.advanceTimersByTimeAsync(RELOAD_GRACE_PERIOD_MS);
  await applying;
}

describe('applyLayoutDirection', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await AsyncStorage.clear();
    jest.clearAllMocks();
    jest.mocked(isRunningInExpoGo).mockReturnValue(false);
    jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);
    jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does nothing when the direction already matches the language', async () => {
    setCurrentDirection(true);

    await applyLayoutDirection('ar');

    expect(reloadAppAsync).not.toHaveBeenCalled();
    expect(console.error).not.toHaveBeenCalled();
  });

  it('forces right-to-left and asks for a reload when switching to Arabic', async () => {
    setCurrentDirection(false);

    await applyAndWaitOutReload('ar');

    expect(I18nManager.forceRTL).toHaveBeenCalledWith(true);
    expect(reloadAppAsync).toHaveBeenCalledTimes(1);
  });

  it('forces left-to-right when switching to English', async () => {
    setCurrentDirection(true);

    await applyAndWaitOutReload('en');

    expect(I18nManager.allowRTL).toHaveBeenCalledWith(false);
    expect(I18nManager.forceRTL).toHaveBeenCalledWith(false);
  });

  it('carries on instead of hanging when the reload never happens', async () => {
    setCurrentDirection(false);

    await expect(applyAndWaitOutReload('ar')).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledTimes(1);
  });

  it('does not retry on later launches after a failed attempt', async () => {
    setCurrentDirection(false);
    await AsyncStorage.setItem(STORAGE_KEYS.layoutDirectionReloadAttempt, 'ar');

    await applyLayoutDirection('ar');

    expect(reloadAppAsync).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledTimes(1);
  });

  it('tries again after an explicit switch clears the failed attempt', async () => {
    setCurrentDirection(false);
    await AsyncStorage.setItem(STORAGE_KEYS.layoutDirectionReloadAttempt, 'ar');

    await forgetFailedDirectionChange();
    await applyAndWaitOutReload('ar');

    expect(reloadAppAsync).toHaveBeenCalledTimes(1);
  });

  it('only warns in Expo Go, where resetting the direction is a known limit', async () => {
    jest.mocked(isRunningInExpoGo).mockReturnValue(true);
    setCurrentDirection(false);

    await applyAndWaitOutReload('ar');

    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(console.error).not.toHaveBeenCalled();
  });
});
