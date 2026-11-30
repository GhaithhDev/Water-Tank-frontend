import { describe, expect, it } from '@jest/globals';

import { createMockData } from '@/api/mock/mock-data';
import type { TankId } from '@/api/mock';

import { resolveSelectedTank } from './selected-tank';

const { tanks } = createMockData(new Date('2026-11-28T12:00:00.000Z'));

describe('resolveSelectedTank', () => {
  it('returns the picked tank', () => {
    const garden = tanks[2];
    expect(resolveSelectedTank(tanks, garden?.id ?? null)).toBe(garden);
  });

  it('falls back to the first tank when nothing was picked', () => {
    expect(resolveSelectedTank(tanks, null)).toBe(tanks[0]);
  });

  it('falls back to the first tank when the picked tank is gone', () => {
    expect(resolveSelectedTank(tanks, 'tank-removed' as TankId)).toBe(tanks[0]);
  });

  it('returns nothing when the account has no tanks', () => {
    expect(resolveSelectedTank([], null)).toBeUndefined();
  });
});
