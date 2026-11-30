/**
 * Sign up, log in, password reset and log out, as TanStack Query mutations.
 * A successful sign in or sign up starts the session (saves the tokens and
 * shows the app).
 */
import { useMutation } from '@tanstack/react-query';

import {
  confirmPasswordReset,
  requestPasswordReset,
  signIn,
  signOut,
  signUp,
  type PasswordResetConfirmation,
  type SignInRequest,
  type SignUpRequest,
} from '@/api/mock';

import { useAuthSession } from './auth-session';
import { loadAuthTokens } from './auth-tokens';

export function useSignIn() {
  const { startSession } = useAuthSession();
  return useMutation({
    mutationFn: (request: SignInRequest) => signIn(request),
    onSuccess: startSession,
  });
}

export function useSignUp() {
  const { startSession } = useAuthSession();
  return useMutation({
    mutationFn: (request: SignUpRequest) => signUp(request),
    onSuccess: startSession,
  });
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) => requestPasswordReset({ email }),
  });
}

export function useConfirmPasswordReset() {
  return useMutation({
    mutationFn: (confirmation: PasswordResetConfirmation) => confirmPasswordReset(confirmation),
  });
}

async function revokeRefreshToken(): Promise<void> {
  const tokens = await loadAuthTokens();
  if (tokens !== null) {
    await signOut(tokens.refreshToken);
  }
}

/**
 * Logs out on the server, then on the phone. The phone side runs even when
 * the server can't be reached: a user who taps "Log out" must be logged out.
 * The refresh token then simply expires on the server.
 */
export function useSignOut() {
  const { endSession } = useAuthSession();
  return useMutation({
    mutationFn: revokeRefreshToken,
    // Offline, "log out" must still work at once rather than wait for a connection.
    networkMode: 'always',
    onSettled: endSession,
  });
}
