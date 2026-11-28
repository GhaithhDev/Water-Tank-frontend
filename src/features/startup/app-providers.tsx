/**
 * App-wide providers: safe areas, translations and the server-data cache
 * (saved to the phone for offline use).
 */
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { i18n } from '@/i18n/i18n';
import {
  connectQueryAppFocus,
  connectQueryNetworkState,
  createQueryClient,
  OFFLINE_CACHE_MAX_AGE_MS,
  QUERY_CACHE_VERSION,
  queryCachePersister,
} from '@/lib/query-client';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => connectQueryNetworkState(), []);
  useEffect(() => connectQueryAppFocus(), []);

  return (
    <SafeAreaProvider>
      <I18nextProvider i18n={i18n}>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{
            persister: queryCachePersister,
            maxAge: OFFLINE_CACHE_MAX_AGE_MS,
            buster: QUERY_CACHE_VERSION,
          }}
        >
          {children}
        </PersistQueryClientProvider>
      </I18nextProvider>
    </SafeAreaProvider>
  );
}
