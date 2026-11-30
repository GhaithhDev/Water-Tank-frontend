/**
 * Whether the user has finished onboarding, saved on the phone. The root
 * navigator reads it to show either onboarding or the main tabs.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { readStoredValue, STORAGE_KEYS, writeStoredValue } from '@/lib/local-storage';

const COMPLETED_VALUE = 'true';

export async function loadHasCompletedOnboarding(): Promise<boolean> {
  return (await readStoredValue(STORAGE_KEYS.hasCompletedOnboarding)) === COMPLETED_VALUE;
}

interface OnboardingState {
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingState | null>(null);

interface OnboardingProviderProps {
  initialHasCompletedOnboarding: boolean;
  children: ReactNode;
}

export function OnboardingProvider({
  initialHasCompletedOnboarding,
  children,
}: OnboardingProviderProps) {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(
    initialHasCompletedOnboarding,
  );

  const state = useMemo<OnboardingState>(
    () => ({
      hasCompletedOnboarding,
      completeOnboarding: async () => {
        await writeStoredValue(STORAGE_KEYS.hasCompletedOnboarding, COMPLETED_VALUE);
        setHasCompletedOnboarding(true);
      },
    }),
    [hasCompletedOnboarding],
  );

  return <OnboardingContext.Provider value={state}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingState {
  const state = useContext(OnboardingContext);
  if (state === null) {
    throw new Error('useOnboarding must be used inside OnboardingProvider');
  }
  return state;
}
