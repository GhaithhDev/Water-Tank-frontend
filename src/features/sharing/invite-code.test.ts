import { describe, expect, it } from '@jest/globals';

import { formatInviteCode, normaliseInviteCode, validateInviteCode } from './invite-code';

describe('invite codes', () => {
  it('shows codes in two halves', () => {
    expect(formatInviteCode('K7PM4QRT')).toBe('K7PM-4QRT');
  });

  it('accepts codes typed in lower case, with spaces or the dash', () => {
    expect(normaliseInviteCode(' k7pm-4qrt ')).toBe('K7PM4QRT');
    expect(normaliseInviteCode('K7PM 4QRT')).toBe('K7PM4QRT');
    expect(validateInviteCode('k7pm-4qrt')).toBeNull();
  });

  it('rejects codes of the wrong length or with other characters', () => {
    expect(validateInviteCode('')).toBe('required');
    expect(validateInviteCode('K7PM-4QR')).toBe('invalidInviteCode');
    expect(validateInviteCode('K7PM-4QR!')).toBe('invalidInviteCode');
  });
});
