/**
 * Server data for tank groups (e.g. "My house"), through TanStack Query, and
 * the changes users make to them. After a change the groups and anything
 * that shows group names or stats are refetched.
 */
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import {
  createGroup,
  deleteGroup,
  fetchGroups,
  renameGroup,
  type GroupId,
  type GroupInput,
} from '@/api/mock';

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

function refetchGroups(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: groupQueryKeys.all });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GroupInput) => createGroup(input),
    onSuccess: () => refetchGroups(queryClient),
  });
}

export function useRenameGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ groupId, input }: { groupId: GroupId; input: GroupInput }) =>
      renameGroup(groupId, input),
    onSuccess: () => refetchGroups(queryClient),
  });
}

export function useDeleteGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (groupId: GroupId) => deleteGroup(groupId),
    onSuccess: () => refetchGroups(queryClient),
  });
}
