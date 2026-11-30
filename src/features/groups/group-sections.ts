/**
 * Arranges tanks under their groups for My Tanks and the tank picker on
 * Home: groups in the API's order, tanks in each group's own order. Empty
 * groups are kept so they can be renamed, filled or deleted.
 */
import type { Group, Tank } from '@/api/mock';

export interface GroupSection {
  group: Group;
  tanks: Tank[];
}

export function buildGroupSections(
  groups: readonly Group[],
  tanks: readonly Tank[],
): GroupSection[] {
  const tanksById = new Map(tanks.map((tank) => [tank.id, tank]));
  return groups.map((group) => ({
    group,
    tanks: group.tankIds.flatMap((tankId) => {
      const tank = tanksById.get(tankId);
      return tank === undefined ? [] : [tank];
    }),
  }));
}
