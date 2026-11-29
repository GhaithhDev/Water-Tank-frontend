/**
 * Server data for in-app notifications (the alerts list and the unread badge),
 * through TanStack Query. The list loads page by page as the user scrolls.
 * Changes (mark read, clear all) refetch the list and the badge afterwards so
 * both always match the server.
 */
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteAllNotifications,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markNotificationRead,
  type NotificationId,
} from '@/api/mock';

export const notificationQueryKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationQueryKeys.all, 'list'] as const,
  unreadCount: () => [...notificationQueryKeys.all, 'unread-count'] as const,
};

/** Newest first. Use `fetchNextPage` when the user reaches the end. */
export function useNotifications() {
  return useInfiniteQuery({
    queryKey: notificationQueryKeys.list(),
    queryFn: ({ pageParam }) => fetchNotifications(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: notificationQueryKeys.unreadCount(),
    queryFn: async () => (await fetchUnreadNotificationCount()).unreadCount,
  });
}

function useRefetchNotificationsAfter<Variables>(change: (variables: Variables) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationQueryKeys.all }),
  });
}

export function useMarkNotificationRead() {
  return useRefetchNotificationsAfter((notificationId: NotificationId) =>
    markNotificationRead(notificationId),
  );
}

export function useDeleteAllNotifications() {
  return useRefetchNotificationsAfter(() => deleteAllNotifications());
}
