/**
 * Test helper: a fresh TanStack Query client per test, wrapped for
 * renderHook/render. Retries are off so errors show at once, and cache
 * garbage collection is off: its timers would otherwise keep Jest running
 * for minutes after the tests finish.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

export function createQueryTestWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  function QueryTestWrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }
  return { queryClient, wrapper: QueryTestWrapper };
}
