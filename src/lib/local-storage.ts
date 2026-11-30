/**
 * Small typed wrapper around AsyncStorage for non-secret preferences that
 * live on the phone (language, onboarding). Secrets such as tokens never go
 * here: they use expo-secure-store (CLAUDE.md, PROJECT_CONTEXT §6).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Every key this app writes, in one place so none collide or get forgotten. */
export const STORAGE_KEYS = {
  language: 'settings.language',
  hasCompletedOnboarding: 'onboarding.completed',
  // The language whose layout direction we last tried to apply with a reload;
  // stops an endless reload loop if the direction can't be applied.
  layoutDirectionReloadAttempt: 'i18n.layoutDirectionReloadAttempt',
  queryCache: 'query.cache',
  // The tank Home and Stats show, chosen in My Tanks.
  selectedTankId: 'tanks.selectedTankId',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export function readStoredValue(key: StorageKey): Promise<string | null> {
  return AsyncStorage.getItem(key);
}

export function writeStoredValue(key: StorageKey, value: string): Promise<void> {
  return AsyncStorage.setItem(key, value);
}

export function removeStoredValue(key: StorageKey): Promise<void> {
  return AsyncStorage.removeItem(key);
}
