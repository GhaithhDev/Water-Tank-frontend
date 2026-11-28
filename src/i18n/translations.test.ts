import { describe, expect, it } from '@jest/globals';

import ar from './locales/ar.json';
import en from './locales/en.json';

// Plural forms differ by language (Arabic has six, English two), so keys are
// compared without their plural suffix.
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

function collectKeys(node: unknown, prefix = ''): string[] {
  if (typeof node !== 'object' || node === null) {
    return [prefix.replace(PLURAL_SUFFIX, '')];
  }
  return Object.entries(node).flatMap(([key, value]) =>
    collectKeys(value, prefix === '' ? key : `${prefix}.${key}`),
  );
}

function uniqueSorted(keys: string[]): string[] {
  return [...new Set(keys)].sort();
}

describe('translations', () => {
  it('Arabic and English have the same keys', () => {
    expect(uniqueSorted(collectKeys(ar))).toEqual(uniqueSorted(collectKeys(en)));
  });

  it('has no empty strings', () => {
    const values = [ar, en].flatMap((resource) => JSON.stringify(resource).match(/:""/g) ?? []);
    expect(values).toEqual([]);
  });
});
