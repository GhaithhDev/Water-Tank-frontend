/**
 * TEMPORARY (removed in milestone 5): fake sign up, sign in and password
 * reset. Two demo users exist, both with the password in MOCK_PASSWORD:
 *   ahmad@example.com - owner of the demo household (three tanks)
 *   sara@example.com  - member of the same household
 * A user created with sign up gets a new, empty account. The password reset
 * code is always MOCK_PASSWORD_RESET_CODE, since no email is sent.
 *
 * The mock serves one account at a time: signing in as a different user
 * replaces the data on screen with that user's account.
 */
import { createEmptyMockData, createMockData, MOCK_MEMBER, MOCK_OWNER } from './mock-data';
import type { MockData } from './mock-data';
import { fail, newMockId, respond } from './mock-server';
import type {
  AuthTokens,
  CurrentUser,
  PasswordResetConfirmation,
  PasswordResetRequest,
  SignInRequest,
  SignUpRequest,
  UserId,
} from './types';

/** Password of the demo users (test data, not a real credential). */
export const MOCK_PASSWORD = 'water-tank-demo';
/** The code "emailed" for every password reset in the mock. */
export const MOCK_PASSWORD_RESET_CODE = '123456';

interface MockAccountUser {
  user: CurrentUser;
  password: string;
  /** Demo users see the demo household; new users start with an empty account. */
  account: 'demoHousehold' | 'newAccount';
}

const registeredUsers: MockAccountUser[] = [
  { user: MOCK_OWNER, password: MOCK_PASSWORD, account: 'demoHousehold' },
  { user: MOCK_MEMBER, password: MOCK_PASSWORD, account: 'demoHousehold' },
];

/** The API treats emails case-insensitively and ignores surrounding spaces. */
function sameEmail(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function findUser(email: string): MockAccountUser | undefined {
  return registeredUsers.find((candidate) => sameEmail(candidate.user.email, email));
}

function tokensFor(user: CurrentUser): AuthTokens {
  return { accessToken: `mock-access-${user.id}`, refreshToken: `mock-refresh-${user.id}` };
}

/** Shows the signed-in user's own account, keeping it if they were already shown. */
function switchToAccountOf(data: MockData, accountUser: MockAccountUser): void {
  if (data.currentUser.id === accountUser.user.id) {
    return;
  }
  const account =
    accountUser.account === 'demoHousehold'
      ? createMockData(new Date(), accountUser.user)
      : createEmptyMockData(accountUser.user);
  Object.assign(data, account);
}

/** POST /v1/auth/sign-in — 401 for an unknown email or a wrong password. */
export function signIn(request: SignInRequest): Promise<AuthTokens> {
  return respond((data) => {
    const accountUser = findUser(request.email);
    if (accountUser?.password !== request.password) {
      fail('invalid-credentials', 'wrong email or password');
    }
    switchToAccountOf(data, accountUser);
    return tokensFor(accountUser.user);
  });
}

/** POST /v1/auth/sign-up — creates the user and a new, empty household. */
export function signUp(request: SignUpRequest): Promise<AuthTokens> {
  return respond((data) => {
    if (findUser(request.email) !== undefined) {
      fail('email-taken', 'an account with this email exists');
    }
    const accountUser: MockAccountUser = {
      user: {
        id: newMockId('user') as UserId,
        displayName: request.displayName,
        email: request.email.trim(),
      },
      password: request.password,
      account: 'newAccount',
    };
    registeredUsers.push(accountUser);
    switchToAccountOf(data, accountUser);
    return tokensFor(accountUser.user);
  });
}

/**
 * POST /v1/auth/password-reset — always 202, whether or not the email has an
 * account, so the endpoint can't be used to find out who has one.
 */
export function requestPasswordReset(_request: PasswordResetRequest): Promise<void> {
  return respond(() => undefined);
}

/** POST /v1/auth/password-reset/confirm — 400 for a wrong or expired code. */
export function confirmPasswordReset(request: PasswordResetConfirmation): Promise<void> {
  return respond(() => {
    const accountUser = findUser(request.email);
    if (accountUser === undefined || request.code !== MOCK_PASSWORD_RESET_CODE) {
      fail('invalid-reset-code', 'wrong or expired reset code');
    }
    accountUser.password = request.newPassword;
  });
}

/** POST /v1/auth/sign-out — revokes the refresh token on the server. */
export function signOut(_refreshToken: string): Promise<void> {
  return respond(() => undefined);
}
