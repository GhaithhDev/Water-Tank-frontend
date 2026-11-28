/** Server data for tank groups (e.g. "My house"), through TanStack Query. */
import { useQuery } from '@tanstack/react-query';

import { fetchGroups } from '@/api/mock';

export const groupQueryKeys = {
  all: ['groups'] as const,
  list: () => [...groupQueryKeys.all, 'list'] as const,
};

export function useGroups() {
  return useQuery({
    queryKey: groupQueryKeys.list(),
    queryFn: async () => (await fetchGroups()).items,
  });
}
