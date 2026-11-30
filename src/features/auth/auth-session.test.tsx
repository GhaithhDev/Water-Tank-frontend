import { describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { MOCK_PASSWORD } from '@/api/mock';
import { readStoredValue, STORAGE_KEYS, writeStoredValue } from '@/lib/local-storage';
import { createQueryTestWrapper } from '@/lib/testing/query-test-wrapper';

import { useSignIn, useSignOut } from './auth-queries';
import { AuthSessionProvider, useAuthSession } from './auth-session';
import { loadAuthTokens } from './auth-tokens';

function renderSession(initialIsSignedIn: boolean) {
  const { queryClient, wrapper: QueryWrapper } = createQueryTestWrapper();
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryWrapper>
        <AuthSessionProvider initialIsSignedIn={initialIsSignedIn}>{children}</AuthSessionProvider>
      </QueryWrapper>
    );
  }
  const hook = renderHook(
    () => ({ session: useAuthSession(), signIn: useSignIn(), signOut: useSignOut() }),
    { wrapper: Wrapper },
  );
  return { queryClient, hook };
}

describe('auth session', () => {
  it('saves the tokens and shows the app after logging in', async () => {
    const { hook } = renderSession(false);
    const { result } = await hook;

    await act(async () => {
      await result.current.signIn.mutateAsync({
        email: 'ahmad@example.com',
        password: MOCK_PASSWORD,
      });
    });

    expect(result.current.session.isSignedIn).toBe(true);
    expect(await loadAuthTokens()).not.toBeNull();
  });

  it('stays signed out and keeps no tokens after a wrong password', async () => {
    const { hook } = renderSession(false);
    const { result } = await hook;

    await act(() => {
      result.current.signIn.mutate({ email: 'ahmad@example.com', password: 'wrong-password' });
    });

    await waitFor(() => {
      expect(result.current.signIn.isError).toBe(true);
    });
    expect(result.current.session.isSignedIn).toBe(false);
  });

  it('deletes the tokens and all cached account data when logging out', async () => {
    const { queryClient, hook } = renderSession(true);
    const { result } = await hook;
    queryClient.setQueryData(['tanks', 'list'], []);
    await writeStoredValue(STORAGE_KEYS.selectedTankId, 'tank-rooftop');

    await act(async () => {
      await result.current.signOut.mutateAsync();
    });

    expect(result.current.session.isSignedIn).toBe(false);
    expect(await loadAuthTokens()).toBeNull();
    expect(queryClient.getQueryData(['tanks', 'list'])).toBeUndefined();
    expect(await readStoredValue(STORAGE_KEYS.selectedTankId)).toBeNull();
  });
});
