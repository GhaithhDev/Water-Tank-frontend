/**
 * Shows a query's data, or the right state when there is none: loading,
 * offline, error (with retry) or empty. Data already on the phone is always
 * shown, even when a refresh fails or the phone is offline, so users keep
 * seeing their last known levels (CLAUDE.md §7).
 */
import type { ReactNode } from 'react';

import { useIsOffline } from '@/lib/use-is-offline';

import { ErrorState, LoadingState, OfflineNoDataState } from './state-views';

/** The parts of a TanStack Query result this component needs. */
interface QueryLike<Data> {
  data: Data | undefined;
  isError: boolean;
  refetch: () => unknown;
}

interface QueryContentProps<Data> {
  query: QueryLike<Data>;
  children: (data: Data) => ReactNode;
  /** When given and true for the data, `empty` is shown instead of children. */
  isEmpty?: (data: Data) => boolean;
  empty?: ReactNode;
}

export function QueryContent<Data>({ query, children, isEmpty, empty }: QueryContentProps<Data>) {
  const isOffline = useIsOffline();

  if (query.data !== undefined) {
    return isEmpty?.(query.data) ? empty : children(query.data);
  }
  if (query.isError) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  // With no connection TanStack Query pauses the request instead of failing.
  return isOffline ? <OfflineNoDataState /> : <LoadingState />;
}
