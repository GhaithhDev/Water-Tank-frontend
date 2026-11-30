// These tests change the shared mock data; Jest gives each test file its own copy.
import { describe, expect, it } from '@jest/globals';

import { fetchTanks } from './mock-api';
import { MOCK_PASSWORD, signIn, signUp } from './mock-auth-api';
import { createGroup, deleteGroup } from './mock-group-api';
import {
  createHouseholdInvite,
  fetchHousehold,
  joinHousehold,
  leaveHousehold,
  MOCK_JOINABLE_INVITE_CODE,
  removeHouseholdMember,
} from './mock-household-api';
import {
  fetchNotificationPreferences,
  updateNotificationPreferences,
} from './mock-notification-preferences-api';
import type { GroupId, UserId } from './types';

describe('mock household, group and preference API', () => {
  it('shows the owner the members and a new invite code that replaces the old one', async () => {
    const before = await fetchHousehold();
    const invite = await createHouseholdInvite();

    expect(before.members.find((member) => member.isCurrentUser)?.role).toBe('owner');
    expect(invite.code).toMatch(/^[A-Z2-9]{8}$/);
    expect((await fetchHousehold()).activeInvite?.code).toBe(invite.code);
  });

  it('refuses to delete a group that still has tanks', async () => {
    await expect(deleteGroup('group-house' as GroupId)).rejects.toMatchObject({
      code: 'group-not-empty',
    });
    const empty = await createGroup({ name: 'Farm' });
    await expect(deleteGroup(empty.id)).resolves.toBeUndefined();
  });

  it('saves only the changed notification preferences', async () => {
    const before = await fetchNotificationPreferences();
    const after = await updateNotificationPreferences({ lowWater: !before.lowWater });

    expect(after).toEqual({ ...before, lowWater: !before.lowWater });
  });

  it('lets the owner remove a member', async () => {
    await removeHouseholdMember('user-sara' as UserId);

    expect((await fetchHousehold()).members).toHaveLength(1);
  });

  it('does not let a member invite, and lets a member leave', async () => {
    await signIn({ email: 'sara@example.com', password: MOCK_PASSWORD });

    await expect(createHouseholdInvite()).rejects.toMatchObject({ code: 'owner-only' });
    expect((await fetchHousehold()).activeInvite).toBeNull();
    await leaveHousehold();
    expect((await fetchTanks()).items).toEqual([]);
  });

  it('joins a household only with a valid code and from an account without tanks', async () => {
    await signUp({ displayName: 'Lina', email: 'lina@example.com', password: 'long-enough' });

    await expect(joinHousehold({ inviteCode: 'WRONG123' })).rejects.toMatchObject({
      code: 'invalid-invite',
    });
    await joinHousehold({ inviteCode: MOCK_JOINABLE_INVITE_CODE });

    expect((await fetchTanks()).items).toHaveLength(3);
    const me = (await fetchHousehold()).members.find((member) => member.isCurrentUser);
    expect(me).toMatchObject({ displayName: 'Lina', role: 'member' });
    await expect(joinHousehold({ inviteCode: MOCK_JOINABLE_INVITE_CODE })).rejects.toMatchObject({
      code: 'household-not-empty',
    });
  });
});
