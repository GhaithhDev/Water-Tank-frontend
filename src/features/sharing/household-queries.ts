/**
 * The household's members and invite code, through TanStack Query, and the
 * changes to them. Joining or leaving a household changes which tanks the
 * user sees, so those two drop all cached account data and load it again.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createHouseholdInvite,
  fetchHousehold,
  joinHousehold,
  leaveHousehold,
  removeHouseholdMember,
  type UserId,
} from '@/api/mock';

export const householdQueryKeys = {
  all: ['household'] as const,
};

export function useHousehold() {
  return useQuery({ queryKey: householdQueryKeys.all, queryFn: fetchHousehold });
}

function useHouseholdMutation<Variables>(change: (variables: Variables) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: householdQueryKeys.all }),
  });
}

/** A new code replaces the old one, which stops working. */
export function useCreateInvite() {
  return useHouseholdMutation(() => createHouseholdInvite());
}

export function useRemoveMember() {
  return useHouseholdMutation((userId: UserId) => removeHouseholdMember(userId));
}

/**
 * Leaving or joining shows a different household's tanks. Old data (tanks
 * the user can no longer see) is dropped, and what's on screen loads again.
 */
function useAccountSwitchMutation<Variables>(change: (variables: Variables) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => queryClient.resetQueries(),
  });
}

export function useLeaveHousehold() {
  return useAccountSwitchMutation(() => leaveHousehold());
}

export function useJoinHousehold() {
  return useAccountSwitchMutation((inviteCode: string) => joinHousehold({ inviteCode }));
}
