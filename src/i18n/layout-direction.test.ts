import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reloadAppAsync } from 'expo';
import { I18nManager } from 'react-native';

import { STORAGE_KEYS } from '@/lib/local-storage';

import { applyLayoutDirection } from './layout-direction';

jest.mock('expo', () => ({ reloadAppAsync: jest.fn(() => Promise.resolve()) }));

// Where the app runs: 'storeClient' is Expo Go, 'bare' a development or store build.
const mockConstants = { executionEnvironment: 'bare' };
jest.mock('expo-constants', () => ({
  __esModule: true,
  // A getter, because jest.mock runs before mockConstants is initialised.
  default: {
    get executionEnvironment() {
      return mockConstants.executionEnvironment;
    },
  },
  ExecutionEnvironment: { Bare: 'bare', Standalone: 'standalone', StoreClient: 'storeClient' },
}));

function setCurrentDirection(isRightToLeft: boolean): void {
  Object.defineProperty(I18nManager, 'isRTL', { value: isRightToLeft, configurable: true });
}

describe('applyLayoutDirection', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);
    jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    mockConstants.executionEnvironment = 'bare';
  });

  it('does nothing when the direction already matches the language', async () => {
    setCurrentDirection(true);

    await expect(applyLayoutDirection('ar')).resolves.toBe('alreadyApplied');
    expect(reloadAppAsync).not.toHaveBeenCalled();
  });

  it('forces right-to-left and reloads when switching to Arabic', async () => {
    setCurrentDirection(false);

    await expect(applyLayoutDirection('ar')).resolves.toBe('reloading');
    expect(I18nManager.forceRTL).toHaveBeenCalledWith(true);
    expect(reloadAppAsync).toHaveBeenCalledTimes(1);
  });

  it('forces left-to-right and reloads when switching to English', async () => {
    setCurrentDirection(true);

    await expect(applyLayoutDirection('en')).resolves.toBe('reloading');
    expect(I18nManager.allowRTL).toHaveBeenCalledWith(false);
    expect(I18nManager.forceRTL).toHaveBeenCalledWith(false);
  });

  it('gives up instead of reloading again when the last reload did not apply', async () => {
    setCurrentDirection(false);
    await AsyncStorage.setItem(STORAGE_KEYS.layoutDirectionReloadAttempt, 'ar');

    await expect(applyLayoutDirection('ar')).resolves.toBe('alreadyApplied');
    expect(reloadAppAsync).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledTimes(1);
  });

  it('only warns when Expo Go resets the direction, since that is an Expo Go limit', async () => {
    mockConstants.executionEnvironment = 'storeClient';
    setCurrentDirection(false);
    await AsyncStorage.setItem(STORAGE_KEYS.layoutDirectionReloadAttempt, 'ar');

    await expect(applyLayoutDirection('ar')).resolves.toBe('alreadyApplied');
    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(console.error).not.toHaveBeenCalled();
  });
});
