/**
 * Server data for tanks, through TanStack Query. Screens use these hooks and
 * never call the API directly; in milestone 5 only the query functions here
 * change from the mock API to the generated client.
 */
import { useQuery } from '@tanstack/react-query';

import {
  fetchTank,
  fetchTankLevelHistory,
  fetchTanks,
  type StatsRange,
  type TankId,
} from '@/api/mock';

export const tankQueryKeys = {
  all: ['tanks'] as const,
  list: () => [...tankQueryKeys.all, 'list'] as const,
  detail: (tankId: TankId) => [...tankQueryKeys.all, 'detail', tankId] as const,
  levelHistory: (tankId: TankId, range: StatsRange) =>
    [...tankQueryKeys.all, 'level-history', tankId, range] as const,
};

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

/** Level over time for the charts. */
export function useTankLevelHistory(tankId: TankId, range: StatsRange) {
  return useQuery({
    queryKey: tankQueryKeys.levelHistory(tankId, range),
    queryFn: () => fetchTankLevelHistory(tankId, range),
  });
}
