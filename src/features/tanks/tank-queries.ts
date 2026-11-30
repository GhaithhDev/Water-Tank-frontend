/**
 * Server data for tanks, through TanStack Query, and the changes users make
 * to them. Screens use these hooks and never call the API directly; in
 * milestone 5 only the query functions here change from the mock API to the
 * generated client. A change to a tank refetches tanks, groups (which list
 * their tanks) and stats.
 */
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import {
  checkDeviceClaim,
  createTank,
  deleteTank,
  fetchTank,
  fetchTankLevelHistory,
  fetchTanks,
  updateTank,
  type DeviceClaim,
  type NewTankInput,
  type StatsRange,
  type Tank,
  type TankId,
  type TankInput,
} from '@/api/mock';
import { groupQueryKeys } from '@/features/groups/group-queries';
import { statsQueryKeys } from '@/features/stats/stats-queries';

export const tankQueryKeys = {
  all: ['tanks'] as const,
  list: () => [...tankQueryKeys.all, 'list'] as const,
  detail: (tankId: TankId) => [...tankQueryKeys.all, 'detail', tankId] as const,
  levelHistory: (tankId: TankId, range: StatsRange) =>
    [...tankQueryKeys.all, 'level-history', tankId, range] as const,
};

/**
 * How often to check for a new tank's first reading, in ms. The sensor sends
 * it within a minute or so of joining Wi-Fi; checking every 5 seconds shows
 * it promptly without hammering the API.
 */
const FIRST_READING_POLL_INTERVAL_MS = 5000;

/** Every tank in the user's account. */
export function useTanks() {
  return useQuery({
    queryKey: tankQueryKeys.list(),
    queryFn: async () => (await fetchTanks()).items,
  });
}

export function useTank(tankId: TankId) {
  return useQuery({
    queryKey: tankQueryKeys.detail(tankId),
    queryFn: () => fetchTank(tankId),
  });
}

function isAwaitingFirstReading(tank: Tank | undefined): boolean {
  return tank?.level.kind === 'awaitingFirstReading';
}

/** A newly added tank, checked every few seconds until its first reading arrives. */
export function useTankUntilFirstReading(tankId: TankId) {
  return useQuery({
    queryKey: tankQueryKeys.detail(tankId),
    queryFn: () => fetchTank(tankId),
    refetchInterval: (query) =>
      isAwaitingFirstReading(query.state.data) ? FIRST_READING_POLL_INTERVAL_MS : false,
  });
}

/** Level over time for the charts. */
export function useTankLevelHistory(tankId: TankId, range: StatsRange) {
  return useQuery({
    queryKey: tankQueryKeys.levelHistory(tankId, range),
    queryFn: () => fetchTankLevelHistory(tankId, range),
  });
}

async function refetchAfterTankChange(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: tankQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: groupQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: statsQueryKeys.all }),
  ]);
}

/** Checks a sensor's ID and claim code before the rest of the add-tank flow. */
export function useCheckDeviceClaim() {
  return useMutation({
    mutationFn: (claim: DeviceClaim) => checkDeviceClaim(claim),
  });
}

export function useCreateTank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewTankInput) => createTank(input),
    onSuccess: () => refetchAfterTankChange(queryClient),
  });
}

export function useUpdateTank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tankId, input }: { tankId: TankId; input: TankInput }) =>
      updateTank(tankId, input),
    onSuccess: () => refetchAfterTankChange(queryClient),
  });
}

export function useDeleteTank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tankId: TankId) => deleteTank(tankId),
    onSuccess: async (_result, tankId) => {
      // Drop the removed tank's own data rather than refetch it into a 404.
      queryClient.removeQueries({ queryKey: tankQueryKeys.detail(tankId) });
      await refetchAfterTankChange(queryClient);
    },
  });
}
