import { describe, expect, it } from '@jest/globals';

import { isAppLanguage, isRightToLeft, resolveStartLanguage } from './languages';

describe('resolveStartLanguage', () => {
  it('starts in Arabic when the user has not chosen a language', () => {
    expect(resolveStartLanguage(null)).toBe('ar');
  });

  it('uses the saved language when it is supported', () => {
    expect(resolveStartLanguage('en')).toBe('en');
    expect(resolveStartLanguage('ar')).toBe('ar');
  });

  it('starts in Arabic when the saved value is not a supported language', () => {
    expect(resolveStartLanguage('fr')).toBe('ar');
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
