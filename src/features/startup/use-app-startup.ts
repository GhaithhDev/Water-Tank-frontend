/**
 * Everything the app must know before showing its first screen: the language
 * (and its layout direction), whether onboarding was completed, whether
 * someone is signed in, and which tank the user last picked. The splash
 * screen stays up until this finishes.
 */
import { useEffect, useState } from 'react';

import type { TankId } from '@/api/mock';
import { loadAuthTokens } from '@/features/auth/auth-tokens';
import { loadHasCompletedOnboarding } from '@/features/onboarding/onboarding-state';
import { loadSelectedTankId } from '@/features/tanks/selected-tank';
import { setUpAppLanguage } from '@/i18n/app-language';

export type AppStartupState =
  | { status: 'loading' }
  | {
      status: 'ready';
      hasCompletedOnboarding: boolean;
      isSignedIn: boolean;
      selectedTankId: TankId | null;
    };

async function runStartup(): Promise<AppStartupState> {
  await setUpAppLanguage();
  const [hasCompletedOnboarding, authTokens, selectedTankId] = await Promise.all([
    loadHasCompletedOnboarding(),
    loadAuthTokens(),
    loadSelectedTankId(),
  ]);
  return {
    status: 'ready',
    hasCompletedOnboarding,
    isSignedIn: authTokens !== null,
    selectedTankId,
  };
}

export function useAppStartup(): AppStartupState {
  const [state, setState] = useState<AppStartupState>({ status: 'loading' });
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    runStartup().then(setState, (cause: unknown) => {
      setError(new Error('App startup failed', { cause }));
    });
  }, []);

  if (error !== null) {
    // Rethrown during render so the root error boundary shows it.
    throw error;
  }
  return state;
}
