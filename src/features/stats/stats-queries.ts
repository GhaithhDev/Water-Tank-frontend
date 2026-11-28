/**
 * Server data for the Statistics screen: a group's consumption, fills and
 * expected next arrival, through TanStack Query. The level chart uses
 * useTankLevelHistory from the tanks feature.
 */
import { useQuery } from '@tanstack/react-query';

import { fetchGroupStats, type GroupId } from '@/api/mock';

export const statsQueryKeys = {
  all: ['stats'] as const,
  group: (groupId: GroupId) => [...statsQueryKeys.all, 'group', groupId] as const,
};

export function useGroupStats(groupId: GroupId) {
  return useQuery({
    queryKey: statsQueryKeys.group(groupId),
    queryFn: () => fetchGroupStats(groupId),
  });
}
