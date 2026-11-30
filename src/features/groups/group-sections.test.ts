import { describe, expect, it } from '@jest/globals';

import { createMockData } from '@/api/mock/mock-data';
import type { Group, GroupId, TankId } from '@/api/mock';

import { buildGroupSections } from './group-sections';

const { tanks } = createMockData(new Date('2026-11-30T12:00:00Z'));

function group(id: string, tankIds: string[]): Group {
  return { id: id as GroupId, name: id, tankIds: tankIds as TankId[] };
}

describe('buildGroupSections', () => {
  it("lists each group's tanks in the group's order", () => {
    const sections = buildGroupSections(
      [group('house', ['tank-garden', 'tank-rooftop']), group('farm', ['tank-ground'])],
      tanks,
    );

    expect(sections.map((section) => section.tanks.map((tank) => tank.id))).toEqual([
      ['tank-garden', 'tank-rooftop'],
      ['tank-ground'],
    ]);
  });

  it('keeps empty groups and skips tank IDs that are not loaded', () => {
    const sections = buildGroupSections([group('empty', []), group('gone', ['tank-x'])], tanks);

    expect(sections.map((section) => section.tanks)).toEqual([[], []]);
  });
});
