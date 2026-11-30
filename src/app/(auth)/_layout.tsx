/**
 * The screens for people who aren't signed in: log in, sign up and the two
 * forgot-password steps. Log in comes first.
 */
import { Stack } from 'expo-router';

import { colors } from '@/theme';

// Without this the routes would open in file-name order (forgot password first).
export const unstable_settings = { initialRouteName: 'sign-in' };

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.backgroundBottom },
      }}
    />
  );
}
