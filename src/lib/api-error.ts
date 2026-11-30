/**
 * Turns a failed API call into a message the user can act on. Each form says
 * which failures it expects ("wrong password", "code expired") and how to
 * word them; anything else becomes a general "something went wrong".
 *
 * The only place that knows how the API reports errors: in milestone 5 this
 * reads the Problem Details `type` from the generated client's error instead
 * of the mock's error code.
 */
import { onlineManager } from '@tanstack/react-query';
import type { TFunction } from 'i18next';

import { MockApiError, type MockApiErrorCode } from '@/api/mock';

export type ApiErrorCode = MockApiErrorCode;

/** The API's reason for a failure, or null for anything else (network, bug). */
export function apiErrorCode(error: unknown): ApiErrorCode | null {
  return error instanceof MockApiError ? error.code : null;
}

/** The message for an error, using the form's wording for the failures it expects. */
export function describeApiError(
  t: TFunction,
  error: unknown,
  expectedMessages: Partial<Record<ApiErrorCode, string>> = {},
): string {
  const code = apiErrorCode(error);
  const expected = code === null ? undefined : expectedMessages[code];
  if (expected !== undefined) {
    return expected;
  }
  return onlineManager.isOnline() ? t('errors.generic') : t('errors.offline');
}
