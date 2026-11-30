/**
 * Whether someone is signed in. The root navigator reads it to show either
 * the login screens or the app. Starting a session saves the tokens; ending
 * one deletes them and every piece of account data cached on the phone, so
 * the next person to sign in on this phone never sees the last one's tanks.
 */
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { AuthTokens } from '@/api/mock';
import { removeStoredValue, STORAGE_KEYS } from '@/lib/local-storage';

import { deleteAuthTokens, saveAuthTokens } from './auth-tokens';

interface AuthSession {
  isSignedIn: boolean;
  startSession: (tokens: AuthTokens) => Promise<void>;
  endSession: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSession | null>(null);

interface AuthSessionProviderProps {
  initialIsSignedIn: boolean;
  children: ReactNode;
}

export function AuthSessionProvider({ initialIsSignedIn, children }: AuthSessionProviderProps) {
  const queryClient = useQueryClient();
  const [isSignedIn, setIsSignedIn] = useState(initialIsSignedIn);

  const session = useMemo<AuthSession>(() => {
    const clearAccountData = async () => {
      queryClient.clear();
      await removeStoredValue(STORAGE_KEYS.selectedTankId);
    };
    return {
      isSignedIn,
      startSession: async (tokens) => {
        await saveAuthTokens(tokens);
        await clearAccountData();
        setIsSignedIn(true);
      },
      endSession: async () => {
        await deleteAuthTokens();
        await clearAccountData();
        setIsSignedIn(false);
      },
    };
  }, [isSignedIn, queryClient]);

  return <AuthSessionContext.Provider value={session}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession(): AuthSession {
  const session = useContext(AuthSessionContext);
  if (session === null) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider');
  }
  return session;
}
