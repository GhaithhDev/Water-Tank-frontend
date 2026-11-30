/**
 * TEMPORARY (removed in milestone 5): fake endpoints that create, rename and
 * delete tank groups. A group must be empty before it can be deleted, so no
 * tank is ever left without a group.
 */
import type { MockData } from './mock-data';
import { fail, newMockId, notFound, respond } from './mock-server';
import type { Group, GroupId, GroupInput } from './types';

function findGroup(data: MockData, groupId: GroupId): Group {
  return data.groups.find((group) => group.id === groupId) ?? notFound('group');
}

/** POST /v1/groups */
export function createGroup(input: GroupInput): Promise<Group> {
  return respond((data) => {
    const group: Group = { id: newMockId('group') as GroupId, name: input.name, tankIds: [] };
    data.groups.push(group);
    return group;
  });
}

/** PATCH /v1/groups/{groupId} */
export function renameGroup(groupId: GroupId, input: GroupInput): Promise<Group> {
  return respond((data) => {
    const group = findGroup(data, groupId);
    group.name = input.name;
    return group;
  });
}

/** DELETE /v1/groups/{groupId} — 409 while the group still has tanks. */
export function deleteGroup(groupId: GroupId): Promise<void> {
  return respond((data) => {
    if (findGroup(data, groupId).tankIds.length > 0) {
      fail('group-not-empty', 'group still has tanks');
    }
    data.groups = data.groups.filter((group) => group.id !== groupId);
    data.groupStats = data.groupStats.filter((stats) => stats.groupId !== groupId);
  });
}
