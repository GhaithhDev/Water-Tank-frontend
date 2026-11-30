import { describe, expect, it } from '@jest/globals';

import { fetchCurrentUser, fetchTanks } from './mock-api';
import {
  confirmPasswordReset,
  MOCK_PASSWORD,
  MOCK_PASSWORD_RESET_CODE,
  signIn,
  signUp,
} from './mock-auth-api';

describe('mock auth API', () => {
  it('signs in a demo user with any letter case and surrounding spaces in the email', async () => {
    const tokens = await signIn({ email: ' Ahmad@Example.com ', password: MOCK_PASSWORD });

    expect(tokens.accessToken).not.toBe('');
    expect(tokens.refreshToken).not.toBe('');
  });

  it('rejects a wrong password with 401', async () => {
    await expect(
      signIn({ email: 'ahmad@example.com', password: 'not-the-password' }),
    ).rejects.toMatchObject({ status: 401, code: 'invalid-credentials' });
  });

  it('rejects signing up with an email that already has an account', async () => {
    await expect(
      signUp({ displayName: 'Ahmad', email: 'AHMAD@example.com', password: 'long-enough' }),
    ).rejects.toMatchObject({ status: 409, code: 'email-taken' });
  });

  it('gives a new user an empty account of their own', async () => {
    await signUp({ displayName: 'Lina', email: 'lina@example.com', password: 'long-enough' });

    expect((await fetchCurrentUser()).displayName).toBe('Lina');
    expect((await fetchTanks()).items).toEqual([]);
  });

  it('brings back the demo household when a demo user signs in again', async () => {
    await signIn({ email: 'sara@example.com', password: MOCK_PASSWORD });

    expect((await fetchCurrentUser()).displayName).toBe('Sara');
    expect((await fetchTanks()).items).toHaveLength(3);
  });

  it('changes the password only with the right reset code', async () => {
    await expect(
      confirmPasswordReset({ email: 'sara@example.com', code: '000000', newPassword: 'new-pass' }),
    ).rejects.toMatchObject({ code: 'invalid-reset-code' });

    await confirmPasswordReset({
      email: 'sara@example.com',
      code: MOCK_PASSWORD_RESET_CODE,
      newPassword: 'new-password',
    });

    await expect(
      signIn({ email: 'sara@example.com', password: 'new-password' }),
    ).resolves.toBeDefined();
  });
});
