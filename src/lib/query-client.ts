/**
 * TanStack Query setup: the cache for all server data, saved to the phone so
 * the app can show the last known levels while offline, and connected to the
 * phone's network and foreground state.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { AppState, type AppStateStatus } from 'react-native';

import { STORAGE_KEYS } from './local-storage';

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;

/**
 * How long fetched data counts as fresh before it is refetched, in ms.
 * Sensors report every 15–30 minutes, so refetching more often than once a
 * minute only wastes battery and data.
 */
const DATA_FRESH_FOR_MS = MS_PER_MINUTE;

/**
 * How long saved data may be shown offline, in ms. After a week the levels
 * are too old to be useful, so they are dropped rather than shown.
 */
export const OFFLINE_CACHE_MAX_AGE_MS = 7 * MS_PER_DAY;

/** Retries after a failed request before showing an error. */
const QUERY_RETRY_COUNT = 2;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DATA_FRESH_FOR_MS,
        // Must be at least the offline age, or saved data is discarded early.
        gcTime: OFFLINE_CACHE_MAX_AGE_MS,
        retry: QUERY_RETRY_COUNT,
      },
    },
  });
}

export const queryCachePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: STORAGE_KEYS.queryCache,
});

/** Saved data from another app version may have another shape; discard it. */
export const QUERY_CACHE_VERSION = Constants.expoConfig?.version ?? 'unknown';

/** Pauses requests while the phone has no connection and resumes after. */
export function connectQueryNetworkState(): () => void {
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      // isConnected is null while unknown; assume online until told otherwise.
      setOnline(state.isConnected !== false);
    }),
  );
  return () => {
    onlineManager.setEventListener(() => undefined);
  };
}

/** Refetches stale data when the user brings the app back to the foreground. */
export function connectQueryAppFocus(): () => void {
  const subscription = AppState.addEventListener('change', (status: AppStateStatus) => {
    focusManager.setFocused(status === 'active');
  });
  return () => {
    subscription.remove();
  };
}
