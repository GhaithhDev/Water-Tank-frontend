/**
 * The tank Home and Stats show. The user picks it in My Tanks; the choice is
 * saved on the phone. If nothing was picked, or the picked tank no longer
 * exists, the first tank is shown.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { Tank, TankId } from '@/api/mock';
import { readStoredValue, STORAGE_KEYS, writeStoredValue } from '@/lib/local-storage';

import { useTanks } from './tank-queries';

export async function loadSelectedTankId(): Promise<TankId | null> {
  return (await readStoredValue(STORAGE_KEYS.selectedTankId)) as TankId | null;
}

/** The picked tank if it still exists, otherwise the first one. */
export function resolveSelectedTank(
  tanks: readonly Tank[],
  selectedTankId: TankId | null,
): Tank | undefined {
  return tanks.find((tank) => tank.id === selectedTankId) ?? tanks[0];
}

interface SelectedTankState {
  selectedTankId: TankId | null;
  selectTank: (tankId: TankId) => void;
}

const SelectedTankContext = createContext<SelectedTankState | null>(null);

interface SelectedTankProviderProps {
  initialSelectedTankId: TankId | null;
  children: ReactNode;
}

export function SelectedTankProvider({
  initialSelectedTankId,
  children,
}: SelectedTankProviderProps) {
  const [selectedTankId, setSelectedTankId] = useState(initialSelectedTankId);

  const state = useMemo<SelectedTankState>(
    () => ({
      selectedTankId,
      selectTank: (tankId) => {
        setSelectedTankId(tankId);
        writeStoredValue(STORAGE_KEYS.selectedTankId, tankId).catch((error: unknown) => {
          // The choice still applies now; it just won't survive a restart.
          console.error('Saving the selected tank failed', error);
        });
      },
    }),
    [selectedTankId],
  );

  return <SelectedTankContext.Provider value={state}>{children}</SelectedTankContext.Provider>;
}

export function useSelectTank(): (tankId: TankId) => void {
  return useSelectedTankState().selectTank;
}

/** The tanks query plus the tank to show from it. */
export function useSelectedTank() {
  const tanksQuery = useTanks();
  const { selectedTankId } = useSelectedTankState();
  const tank = tanksQuery.data ? resolveSelectedTank(tanksQuery.data, selectedTankId) : undefined;
  return { tanksQuery, tank };
}

function useSelectedTankState(): SelectedTankState {
  const state = useContext(SelectedTankContext);
  if (state === null) {
    throw new Error('Selected tank hooks must be used inside SelectedTankProvider');
  }
  return state;
}
