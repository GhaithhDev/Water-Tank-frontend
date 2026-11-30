/**
 * Groups with their tanks, from the groups and tanks queries together. It
 * looks like one query to QueryContent: data once both have loaded, an error
 * if either failed, and a retry that refetches both.
 */
import { useTanks } from '@/features/tanks/tank-queries';

import { useGroups } from './group-queries';
import { buildGroupSections, type GroupSection } from './group-sections';

interface GroupSectionsQuery {
  data: GroupSection[] | undefined;
  isError: boolean;
  refetch: () => Promise<unknown>;
  /** When the older of the two was fetched, in ms since 1970; 0 until both have been. */
  dataUpdatedAt: number;
}

export function useGroupSections(): GroupSectionsQuery {
  const groupsQuery = useGroups();
  const tanksQuery = useTanks();
  const isLoaded = groupsQuery.data !== undefined && tanksQuery.data !== undefined;

  return {
    data: isLoaded ? buildGroupSections(groupsQuery.data, tanksQuery.data) : undefined,
    isError: groupsQuery.isError || tanksQuery.isError,
    refetch: () => Promise.all([groupsQuery.refetch(), tanksQuery.refetch()]),
    dataUpdatedAt: Math.min(groupsQuery.dataUpdatedAt, tanksQuery.dataUpdatedAt),
  };
}
