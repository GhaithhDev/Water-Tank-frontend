import { describe, expect, it } from '@jest/globals';

import { isAppLanguage, isRightToLeft, resolveStartLanguage } from './languages';

describe('resolveStartLanguage', () => {
  it('uses the saved language when it is supported', () => {
    expect(resolveStartLanguage('ar', ['en'])).toBe('ar');
  });

  it('ignores a saved value that is not a supported language', () => {
    expect(resolveStartLanguage('fr', ['ar'])).toBe('ar');
  });

  it('picks the first supported phone language in preference order', () => {
    expect(resolveStartLanguage(null, ['fr', 'en', 'ar'])).toBe('en');
  });

  it('skips phone languages the OS could not report', () => {
    expect(resolveStartLanguage(null, [null, 'ar'])).toBe('ar');
  });

  it('falls back to English when nothing matches', () => {
    expect(resolveStartLanguage(null, ['fr', 'de'])).toBe('en');
  });
});

describe('isRightToLeft', () => {
  it('is true for Arabic and false for English', () => {
    expect(isRightToLeft('ar')).toBe(true);
    expect(isRightToLeft('en')).toBe(false);
  });
});

describe('isAppLanguage', () => {
  it('accepts only supported language codes', () => {
    expect(isAppLanguage('ar')).toBe(true);
    expect(isAppLanguage('AR')).toBe(false);
    expect(isAppLanguage(undefined)).toBe(false);
  });
});
