/**
 * Form checks shared by several features, and the list of problems any form
 * check can report. Each problem has a message under `validation.` in the
 * translations.
 */

export type ValidationProblem =
  | 'required'
  | 'tooLong'
  | 'invalidEmail'
  | 'passwordTooShort'
  | 'passwordTooLong'
  | 'invalidResetCode'
  | 'invalidNumber'
  | 'dimensionOutOfRange'
  | 'invalidInviteCode'
  | 'invalidDeviceId'
  | 'invalidClaimCode';

/**
 * Longest name for a person, tank or group, in characters. Long enough for
 * "Rooftop tank above the kitchen", short enough to fit on one line in lists.
 */
export const NAME_MAX_LENGTH = 40;

/** A name someone types (their own, a tank's, a group's). */
export function validateName(name: string): ValidationProblem | null {
  const trimmed = name.trim();
  if (trimmed === '') {
    return 'required';
  }
  return trimmed.length > NAME_MAX_LENGTH ? 'tooLong' : null;
}

/** True when every field of a form passed its check. */
export function hasNoProblems(problems: Record<string, ValidationProblem | null>): boolean {
  return Object.values(problems).every((problem) => problem === null);
}
