/**
 * What a form should say about its last submit: an error from the API, or
 * that it's waiting for a connection (TanStack Query holds a change made
 * offline and sends it when the phone is back online).
 */
import type { UseMutationResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { describeApiError, type ApiErrorCode } from './api-error';

export interface MutationMessage {
  message: string;
  tone: 'error' | 'info';
}

type MutationState = Pick<
  UseMutationResult<unknown, unknown, never>,
  'isError' | 'isPaused' | 'error'
>;

export function useMutationMessage(
  mutation: MutationState,
  expectedMessages: Partial<Record<ApiErrorCode, string>> = {},
): MutationMessage | null {
  const { t } = useTranslation();
  if (mutation.isPaused) {
    return { message: t('errors.waitingForConnection'), tone: 'info' };
  }
  if (mutation.isError) {
    return { message: describeApiError(t, mutation.error, expectedMessages), tone: 'error' };
  }
  return null;
}
