/**
 * Which alert categories reach this user's phones, through TanStack Query. A
 * switch flips at once (optimistic update) and flips back if the server
 * refuses, so the screen never lies about what is saved for long.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchNotificationPreferences,
  updateNotificationPreferences,
  type AlertCategory,
  type NotificationPreferences,
} from '@/api/mock';

export const notificationPreferenceQueryKeys = {
  all: ['notification-preferences'] as const,
};

export function useNotificationPreferences() {
  return useQuery({
    queryKey: notificationPreferenceQueryKeys.all,
    queryFn: fetchNotificationPreferences,
  });
}

interface PreferenceChange {
  category: AlertCategory;
  isEnabled: boolean;
}

export function useSetNotificationPreference() {
  const queryClient = useQueryClient();
  const queryKey = notificationPreferenceQueryKeys.all;

  return useMutation({
    mutationFn: ({ category, isEnabled }: PreferenceChange) =>
      updateNotificationPreferences({ [category]: isEnabled }),
    onMutate: async ({ category, isEnabled }) => {
      // A refetch landing now would overwrite the optimistic value.
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<NotificationPreferences>(queryKey);
      if (previous !== undefined) {
        queryClient.setQueryData(queryKey, { ...previous, [category]: isEnabled });
      }
      return { previous };
    },
    onError: (_error, _change, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
