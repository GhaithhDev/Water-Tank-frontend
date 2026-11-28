/**
 * Server data for in-app notifications (the alerts list and the unread badge),
 * through TanStack Query. The list loads page by page as the user scrolls.
 */
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { fetchNotifications, fetchUnreadNotificationCount } from '@/api/mock';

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
