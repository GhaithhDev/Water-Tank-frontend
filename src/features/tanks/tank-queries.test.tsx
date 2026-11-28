import { describe, expect, it } from '@jest/globals';
import { renderHook, waitFor } from '@testing-library/react-native';

import type { TankId } from '@/api/mock';
import { createQueryTestWrapper } from '@/lib/testing/query-test-wrapper';

import { useTank, useTanks } from './tank-queries';

describe('tank queries', () => {
  it('useTanks returns the tanks in the account', async () => {
    const { wrapper } = createQueryTestWrapper();
    const { result } = await renderHook(() => useTanks(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data?.map((tank) => tank.name)).toEqual([
      'Rooftop Tank',
      'Ground Tank',
      'Garden Tank',
    ]);
  });

  it('useTank reports an error for a tank that does not exist', async () => {
    const { wrapper } = createQueryTestWrapper();
    const { result } = await renderHook(() => useTank('tank-unknown' as TankId), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
