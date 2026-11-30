/**
 * The signed-in user's tokens, kept in the phone's secure storage (Keychain
 * on iOS, Keystore-encrypted storage on Android), never in AsyncStorage
 * (CLAUDE.md §6, PROJECT_CONTEXT §6). The app never stores the password.
 */
import * as SecureStore from 'expo-secure-store';

import type { AuthTokens } from '@/api/mock';

// Never renamed once released, or every user would be signed out.
const ACCESS_TOKEN_KEY = 'auth.accessToken';
const REFRESH_TOKEN_KEY = 'auth.refreshToken';

export async function loadAuthTokens(): Promise<AuthTokens | null> {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  ]);
  if (accessToken === null || refreshToken === null) {
    return null;
  }
  return { accessToken, refreshToken };
}

export async function saveAuthTokens(tokens: AuthTokens): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

export async function deleteAuthTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}
