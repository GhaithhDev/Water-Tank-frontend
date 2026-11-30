/**
 * The add-tank flow: scan the sensor, name the tank, its shape, Wi-Fi setup,
 * then wait for the first reading. The draft lives here, so it survives
 * moving between steps and is dropped when the flow closes.
 */
import { Stack } from 'expo-router';

import { AddTankDraftProvider } from '@/features/add-tank/add-tank-draft';
import { colors } from '@/theme';

// Without this the steps would open in file-name order (details first).
export const unstable_settings = { initialRouteName: 'scan' };

export default function AddTankLayout() {
  return (
    <AddTankDraftProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.backgroundBottom },
        }}
      />
    </AddTankDraftProvider>
  );
}
