/**
 * Whether the phone has no connection right now, as TanStack Query sees it
 * (fed by NetInfo in src/lib/query-client.ts).
 */
import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void): () => void {
  return onlineManager.subscribe(onChange);
}

function isOffline(): boolean {
  return !onlineManager.isOnline();
}

export function useIsOffline(): boolean {
  return useSyncExternalStore(subscribe, isOffline);
}
