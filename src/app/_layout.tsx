/**
 * Root layout: the navigation container every screen lives in.
 * Milestone 0 only proves the app starts; milestone 1 adds the theme, font
 * loading, i18n, TanStack Query and the onboarding/tabs shell here.
 */
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
