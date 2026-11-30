/**
 * Root layout. Keeps the splash screen up while fonts, the language and the
 * onboarding flag load, then shows onboarding (first run) or the main app,
 * with the low-water alert as a modal over it.
 * Stack.Protected sends the user to whichever group of screens is allowed.
 */
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { OnboardingProvider, useOnboarding } from '@/features/onboarding/onboarding-state';
import { AppProviders } from '@/features/startup/app-providers';
import { useAppStartup } from '@/features/startup/use-app-startup';
import { SelectedTankProvider } from '@/features/tanks/selected-tank';
import { colors, fontAssets } from '@/theme';

void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { hasCompletedOnboarding } = useOnboarding();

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
      <Stack.Protected guard={hasCompletedOnboarding}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="tanks" />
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
        <SelectedTankProvider initialSelectedTankId={startup.selectedTankId}>
          <StatusBar style="light" />
          <RootNavigator />
        </SelectedTankProvider>
      </OnboardingProvider>
    </AppProviders>
  );
}
