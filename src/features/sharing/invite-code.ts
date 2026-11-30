/**
 * Household invite codes as people see and type them. The API issues eight
 * letters and digits ("K7PM4QRT"); the app shows them in two halves
 * ("K7PM-4QRT") so they are easy to read out, and accepts them typed in any
 * case, with or without the dash or spaces.
 */
import { toWesternDigits } from '@/lib/digits';
import type { ValidationProblem } from '@/lib/validation';

const INVITE_CODE_LENGTH = 8;
const HALF = INVITE_CODE_LENGTH / 2;
const INVITE_CODE_PATTERN = new RegExp(`^[A-Z0-9]{${INVITE_CODE_LENGTH}}$`);

/** Longest text the field accepts: the code plus its dash. */
export const INVITE_CODE_INPUT_MAX_LENGTH = INVITE_CODE_LENGTH + 1;

export function formatInviteCode(code: string): string {
  return `${code.slice(0, HALF)}-${code.slice(HALF)}`;
}

/** The code as the API expects it: upper case, no dash or spaces. */
export function normaliseInviteCode(text: string): string {
  return toWesternDigits(text).replace(/[\s-]/g, '').toUpperCase();
}

export function validateInviteCode(text: string): ValidationProblem | null {
  if (text.trim() === '') {
    return 'required';
  }
  return INVITE_CODE_PATTERN.test(normaliseInviteCode(text)) ? null : 'invalidInviteCode';
}
