/**
 * Checks the login forms make before sending anything, so people see a
 * mistake at once. The API checks again; these only catch the obvious.
 * Each check returns the problem (a translation key under `validation.`) or
 * null when the value is fine.
 */
import { toWesternDigits } from '@/lib/digits';
import type { ValidationProblem } from '@/lib/validation';

/**
 * Shortest password accepted: 8 characters, the minimum in NIST SP 800-63B
 * for user-chosen passwords.
 */
export const PASSWORD_MIN_LENGTH = 8;
/** Longest password accepted; long enough for passphrases and password managers. */
export const PASSWORD_MAX_LENGTH = 128;
/** Password reset codes are 6 digits (ADR 0005). */
export const RESET_CODE_LENGTH = 6;

// Deliberately loose: one "@" with something on both sides and a dot in the
// domain. Stricter patterns reject real addresses; the API sends the email.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_CODE_PATTERN = new RegExp(`^\\d{${RESET_CODE_LENGTH}}$`);

export function validateEmail(email: string): ValidationProblem | null {
  const trimmed = email.trim();
  if (trimmed === '') {
    return 'required';
  }
  return EMAIL_PATTERN.test(trimmed) ? null : 'invalidEmail';
}

/** For new passwords (sign up, reset). Login only checks one was typed. */
export function validateNewPassword(password: string): ValidationProblem | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return 'passwordTooShort';
  }
  return password.length > PASSWORD_MAX_LENGTH ? 'passwordTooLong' : null;
}

/** The code as the API expects it: trimmed, with Western digits. */
export function normaliseResetCode(code: string): string {
  return toWesternDigits(code).trim();
}

export function validateResetCode(code: string): ValidationProblem | null {
  return RESET_CODE_PATTERN.test(normaliseResetCode(code)) ? null : 'invalidResetCode';
}
