/**
 * What the user has entered so far in the add-tank flow, kept while they move
 * between its steps and dropped when they leave the flow. It is not server
 * data: nothing is saved until the shape step creates the tank.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { DeviceClaim, GroupId, TankId } from '@/api/mock';

/** Which group the new tank goes in: one that exists, or a new one to create. */
export type GroupChoice = { kind: 'existing'; groupId: GroupId } | { kind: 'new'; name: string };

export interface AddTankDraft {
  claim: DeviceClaim | null;
  name: string;
  groupChoice: GroupChoice | null;
  /** Set once the tank exists, for the Wi-Fi and first-reading steps. */
  createdTankId: TankId | null;
}

interface AddTankDraftState {
  draft: AddTankDraft;
  updateDraft: (changes: Partial<AddTankDraft>) => void;
}

const EMPTY_DRAFT: AddTankDraft = {
  claim: null,
  name: '',
  groupChoice: null,
  createdTankId: null,
};

const AddTankDraftContext = createContext<AddTankDraftState | null>(null);

export function AddTankDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const state = useMemo<AddTankDraftState>(
    () => ({
      draft,
      updateDraft: (changes) => {
        setDraft((current) => ({ ...current, ...changes }));
      },
    }),
    [draft],
  );
  return <AddTankDraftContext.Provider value={state}>{children}</AddTankDraftContext.Provider>;
}

export function useAddTankDraft(): AddTankDraftState {
  const state = useContext(AddTankDraftContext);
  if (state === null) {
    throw new Error('useAddTankDraft must be used inside AddTankDraftProvider');
  }
  return state;
}
