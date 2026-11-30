/**
 * TEMPORARY (removed in milestone 5): fake household sharing. The owner
 * creates an invite code; another person enters it to join and see the
 * household's tanks. To try joining, sign up as a new user (an empty account)
 * and enter MOCK_JOINABLE_INVITE_CODE.
 */
import { createEmptyMockData, createMockData, MOCK_OWNER, type MockData } from './mock-data';
import { fail, respond } from './mock-server';
import type { Household, HouseholdInvite, JoinHouseholdRequest, UserId } from './types';

/** An invite from the demo household that an empty account can join with. */
export const MOCK_JOINABLE_INVITE_CODE = 'H3XW9JNA';

/** How long a new invite code stays valid, in hours. */
const INVITE_VALID_HOURS = 48;
const MS_PER_HOUR = 3_600_000;
// No 0/O or 1/I/L, so a code read aloud or typed from a photo can't be misread.
const INVITE_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const INVITE_CODE_LENGTH = 8;

function isOwner(data: MockData): boolean {
  return data.members.some(
    (member) => member.userId === data.currentUser.id && member.role === 'owner',
  );
}

function requireOwner(data: MockData): void {
  if (!isOwner(data)) {
    fail('owner-only', 'only the household owner can do this');
  }
}

function randomInviteCode(): string {
  return Array.from(
    { length: INVITE_CODE_LENGTH },
    () => INVITE_CODE_ALPHABET[Math.floor(Math.random() * INVITE_CODE_ALPHABET.length)] ?? 'A',
  ).join('');
}

/** GET /v1/household */
export function fetchHousehold(): Promise<Household> {
  return respond((data) => ({
    members: data.members.map((member) => ({
      ...member,
      isCurrentUser: member.userId === data.currentUser.id,
    })),
    activeInvite: isOwner(data) ? data.activeInvite : null,
  }));
}

/** POST /v1/household/invites — owner only; replaces the previous code. */
export function createHouseholdInvite(): Promise<HouseholdInvite> {
  return respond((data) => {
    requireOwner(data);
    data.activeInvite = {
      code: randomInviteCode(),
      expiresAt: new Date(Date.now() + INVITE_VALID_HOURS * MS_PER_HOUR).toISOString(),
    };
    return data.activeInvite;
  });
}

/** DELETE /v1/household/members/{userId} — owner only. */
export function removeHouseholdMember(userId: UserId): Promise<void> {
  return respond((data) => {
    requireOwner(data);
    data.members = data.members.filter((member) => member.userId !== userId);
  });
}

/**
 * POST /v1/household/leave — members only; the owner can't leave their own
 * household. Afterwards the user has a new, empty household of their own.
 */
export function leaveHousehold(): Promise<void> {
  return respond((data) => {
    if (isOwner(data)) {
      fail('owner-cannot-leave', 'the owner cannot leave the household');
    }
    Object.assign(data, createEmptyMockData(data.currentUser));
  });
}

/**
 * POST /v1/household/join — only from an account without tanks, so nobody's
 * tanks are lost or merged by accident (a question in docs/api-needs.md).
 */
export function joinHousehold(request: JoinHouseholdRequest): Promise<void> {
  return respond((data) => {
    if (request.inviteCode !== MOCK_JOINABLE_INVITE_CODE) {
      fail('invalid-invite', 'wrong or expired invite code');
    }
    if (data.tanks.length > 0) {
      fail('household-not-empty', 'the account already has tanks');
    }
    const user = data.currentUser;
    Object.assign(data, createMockData(new Date(), user));
    data.members = [
      { userId: MOCK_OWNER.id, displayName: MOCK_OWNER.displayName, role: 'owner' },
      { userId: user.id, displayName: user.displayName, role: 'member' },
    ];
  });
}
