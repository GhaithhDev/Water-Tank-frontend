import { afterEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/api/mock/mock-scenario';
import { createQueryTestWrapper } from '@/lib/testing/query-test-wrapper';

import {
  notificationPreferenceQueryKeys,
  useNotificationPreferences,
  useSetNotificationPreference,
} from './notification-preference-queries';

/**
 * Saving waits for the mock's network delay and then refetches (another
 * delay), so allow longer than waitFor's default second.
 */
const SAVE_AND_REFETCH_TIMEOUT = { timeout: 4000 };

async function renderPreferences() {
  const { queryClient, wrapper } = createQueryTestWrapper();
  const { result } = await renderHook(
    () => ({
      preferences: useNotificationPreferences(),
      setPreference: useSetNotificationPreference(),
    }),
    { wrapper },
  );
  await waitFor(() => {
    expect(result.current.preferences.isSuccess).toBe(true);
  });
  return { queryClient, result };
}

describe('notification preferences', () => {
  afterEach(() => {
    setMockScenario('normal');
  });

  it('shows a change at once and keeps it once saved', async () => {
    const { result } = await renderPreferences();
    const wasEnabled = result.current.preferences.data?.lowWater;

    await act(() => {
      result.current.setPreference.mutate({ category: 'lowWater', isEnabled: !wasEnabled });
    });

    expect(result.current.preferences.data?.lowWater).toBe(!wasEnabled);
    await waitFor(() => {
      expect(result.current.setPreference.isSuccess).toBe(true);
    }, SAVE_AND_REFETCH_TIMEOUT);
    expect(result.current.preferences.data?.lowWater).toBe(!wasEnabled);
  });

  it('puts the switch back when saving fails', async () => {
    const { queryClient, result } = await renderPreferences();
    const before = queryClient.getQueryData(notificationPreferenceQueryKeys.all);
    setMockScenario('error');

    await act(() => {
      result.current.setPreference.mutate({ category: 'waterArriving', isEnabled: false });
    });

    await waitFor(() => {
      expect(result.current.setPreference.isError).toBe(true);
    }, SAVE_AND_REFETCH_TIMEOUT);
    expect(queryClient.getQueryData(notificationPreferenceQueryKeys.all)).toEqual(before);
  });
});
