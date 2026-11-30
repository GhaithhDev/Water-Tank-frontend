/**
 * Root layout. Keeps the splash screen up while fonts, the language, the
 * onboarding flag and the login state load, then shows onboarding (first
 * run), the login screens (signed out) or the app (signed in).
 * Stack.Protected sends the user to whichever group of screens is allowed,
 * so every screen of the app must be listed inside the signed-in group.
 */
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthSessionProvider, useAuthSession } from '@/features/auth/auth-session';
import { OnboardingProvider, useOnboarding } from '@/features/onboarding/onboarding-state';
import { AppProviders } from '@/features/startup/app-providers';
import { useAppStartup } from '@/features/startup/use-app-startup';
import { SelectedTankProvider } from '@/features/tanks/selected-tank';
import { colors, fontAssets } from '@/theme';

void SplashScreen.preventAutoHideAsync();

/** Screens that slide up over the current one, for short edits and pickers. */
const MODAL_OPTIONS = { presentation: 'modal' } as const;

function RootNavigator() {
  const { hasCompletedOnboarding } = useOnboarding();
  const { isSignedIn } = useAuthSession();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.backgroundBottom },
      }}
    >
      <Stack.Protected guard={!hasCompletedOnboarding}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={hasCompletedOnboarding && !isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={hasCompletedOnboarding && isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="tanks" />
        <Stack.Screen name="tank-details/[tankId]" />
        <Stack.Screen name="tank-edit/[tankId]" options={MODAL_OPTIONS} />
        <Stack.Screen name="select-tank" options={MODAL_OPTIONS} />
        <Stack.Screen name="group-form" options={MODAL_OPTIONS} />
        <Stack.Screen name="add-tank" />
        <Stack.Screen name="notification-settings" />
        <Stack.Screen name="battery-guide" />
        <Stack.Screen name="tank-sharing" />
        <Stack.Screen name="join-household" />
        <Stack.Screen
          name="low-water-alert"
          options={{
            presentation: 'transparentModal',
            animation: 'fade',
            // Let the screen behind show through the dimmed overlay.
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const startup = useAppStartup();
  const fontsSettled = fontsLoaded || fontError !== null;
  const isReady = fontsSettled && startup.status === 'ready';

  useEffect(() => {
    if (fontError !== null) {
      // The app still works with the system font, so carry on and report it.
      console.error('Loading the app font failed; using the system font', fontError);
    }
  }, [fontError]);

  useEffect(() => {
    if (isReady) {
      void SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <AppProviders>
      <OnboardingProvider initialHasCompletedOnboarding={startup.hasCompletedOnboarding}>
        <AuthSessionProvider initialIsSignedIn={startup.isSignedIn}>
          <SelectedTankProvider initialSelectedTankId={startup.selectedTankId}>
            <StatusBar style="light" />
            <RootNavigator />
          </SelectedTankProvider>
        </AuthSessionProvider>
      </OnboardingProvider>
    </AppProviders>
  );
}
