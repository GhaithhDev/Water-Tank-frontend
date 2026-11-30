/**
 * Creates the tank the user drafted: first its new group if they asked for
 * one, then the tank with its sensor claim. A new group is remembered in the
 * draft as soon as it exists, so retrying after a failed tank creation
 * doesn't make the group twice.
 */
import type { GroupId, Tank, TankShape } from '@/api/mock';
import { useCreateGroup } from '@/features/groups/group-queries';
import { useCreateTank } from '@/features/tanks/tank-queries';

import { useAddTankDraft } from './add-tank-draft';

export function useCreateDraftedTank() {
  const { draft, updateDraft } = useAddTankDraft();
  const createGroup = useCreateGroup();
  const createTank = useCreateTank();

  const resolveGroupId = async (): Promise<GroupId> => {
    const choice = draft.groupChoice;
    if (choice === null) {
      throw new Error('The add-tank flow reached the shape step without a group');
    }
    if (choice.kind === 'existing') {
      return choice.groupId;
    }
    const group = await createGroup.mutateAsync({ name: choice.name });
    updateDraft({ groupChoice: { kind: 'existing', groupId: group.id } });
    return group.id;
  };

  const create = async (shape: TankShape): Promise<Tank> => {
    if (draft.claim === null) {
      throw new Error('The add-tank flow reached the shape step without a sensor');
    }
    const groupId = await resolveGroupId();
    const tank = await createTank.mutateAsync({
      claim: draft.claim,
      name: draft.name,
      groupId,
      shape,
    });
    updateDraft({ createdTankId: tank.id });
    return tank;
  };

  return {
    create,
    isPending: createGroup.isPending || createTank.isPending,
    /** Whichever of the two requests failed last, for the form's message. */
    failedMutation: createTank.isError ? createTank : createGroup,
  };
}
