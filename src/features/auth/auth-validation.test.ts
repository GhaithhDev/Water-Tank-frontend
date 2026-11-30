import { describe, expect, it } from '@jest/globals';

import { validateName } from '@/lib/validation';

import { validateEmail, validateNewPassword, validateResetCode } from './auth-validation';

describe('login form checks', () => {
  it('accepts ordinary emails, ignoring surrounding spaces', () => {
    expect(validateEmail('ahmad@example.com')).toBeNull();
    expect(validateEmail('  sara.k+tanks@mail.example.jo ')).toBeNull();
  });

  it('asks for an email when empty and rejects ones without a domain', () => {
    expect(validateEmail('   ')).toBe('required');
    expect(validateEmail('ahmad@example')).toBe('invalidEmail');
    expect(validateEmail('ahmad example.com')).toBe('invalidEmail');
  });

  it('needs new passwords of 8 to 128 characters', () => {
    expect(validateNewPassword('1234567')).toBe('passwordTooShort');
    expect(validateNewPassword('12345678')).toBeNull();
    expect(validateNewPassword('x'.repeat(129))).toBe('passwordTooLong');
  });

  it('accepts only 6-digit reset codes', () => {
    expect(validateResetCode('123456')).toBeNull();
    expect(validateResetCode('12345')).toBe('invalidResetCode');
    expect(validateResetCode('12a456')).toBe('invalidResetCode');
    expect(validateResetCode('١٢٣٤٥٦')).toBeNull();
  });

  it('needs a name of at most 40 characters', () => {
    expect(validateName(' ')).toBe('required');
    expect(validateName('Ahmad')).toBeNull();
    expect(validateName('x'.repeat(41))).toBe('tooLong');
  });
});
