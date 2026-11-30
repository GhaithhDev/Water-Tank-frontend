// Plural forms must be right on the phone, where Hermes has no
// Intl.PluralRules. These tests remove it, as on Hermes, before loading the
// app's i18n setup, so they fail if the polyfill is missing.
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';

import type { i18n as I18nInstance } from 'i18next';

import type * as AppI18nModule from './i18n';

const nativePluralRules = Intl.PluralRules;

describe('plural forms without a built-in Intl.PluralRules', () => {
  let i18n: I18nInstance;

  beforeAll(async () => {
    Reflect.deleteProperty(Intl, 'PluralRules');
    // The app module must load after Intl.PluralRules is gone, like on Hermes.
    const appI18n = jest.requireActual<typeof AppI18nModule>('./i18n');
    await appI18n.initI18n('ar');
    i18n = appI18n.i18n;
  });

  afterAll(() => {
    Object.defineProperty(Intl, 'PluralRules', {
      value: nativePluralRules,
      configurable: true,
      writable: true,
    });
  });

  it('uses the Arabic "few" form for 3', async () => {
    await i18n.changeLanguage('ar');
    expect(i18n.t('home.daysRemainingValue', { count: 3 })).toBe('حوالي 3 أيام');
    expect(i18n.t('stats.fillsValue', { count: 4 })).toBe('4 مرات');
  });

  it('uses the Arabic "two" form for 2', async () => {
    await i18n.changeLanguage('ar');
    expect(i18n.t('home.daysRemainingValue', { count: 2 })).toBe('حوالي يومين');
  });

  it('uses the English singular for 1', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.t('home.daysRemainingValue', { count: 1 })).toBe('About 1 day');
    expect(i18n.t('stats.fillsValue', { count: 4 })).toBe('4 times');
  });
});
