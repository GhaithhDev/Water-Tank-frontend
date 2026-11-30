/**
 * Everything the app must know before showing its first screen: the language
 * (and its layout direction) and whether onboarding was completed. The splash
 * screen stays up until this finishes.
 */
import { useEffect, useState } from 'react';

import { setUpAppLanguage } from '@/i18n/app-language';
import { loadHasCompletedOnboarding } from '@/features/onboarding/onboarding-state';

export type AppStartupState =
  | { status: 'loading' }
  // The app is reloading to apply a new layout direction; render nothing.
  | { status: 'reloading' }
  | { status: 'ready'; hasCompletedOnboarding: boolean };

async function runStartup(): Promise<AppStartupState> {
  const languageResult = await setUpAppLanguage();
  if (languageResult === 'reloading') {
    return { status: 'reloading' };
  }
  return { status: 'ready', hasCompletedOnboarding: await loadHasCompletedOnboarding() };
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
