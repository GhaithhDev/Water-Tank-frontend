/**
 * Edit a tank: its name, its group, and its shape and inside sizes. Changing
 * the shape changes how the API turns readings into litres (a new
 * calibration; old readings are kept and can be recomputed).
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GroupId, Tank, TankId } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { ChoiceList } from '@/components/choice-list';
import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextField } from '@/components/text-field';
import { useGroups } from '@/features/groups/group-queries';
import { useFieldErrors } from '@/lib/use-field-errors';
import { useMutationMessage } from '@/lib/use-mutation-message';
import { hasNoProblems, NAME_MAX_LENGTH, validateName } from '@/lib/validation';

import { TankShapeSection } from './tank-form/components/tank-shape-section';
import { useTankShapeForm } from './tank-form/use-tank-shape-form';
import { useTank, useUpdateTank } from './tank-queries';

const LIMITS = { nameMax: NAME_MAX_LENGTH };

function EditTankForm({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  const groups = useGroups().data ?? [];
  const [name, setName] = useState(tank.name);
  const [groupId, setGroupId] = useState<GroupId>(tank.groupId);
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const shapeForm = useTankShapeForm(tank.shape, hasTriedSubmit);
  const updateTank = useUpdateTank();

  const problems = { name: validateName(name) };
  const errors = useFieldErrors(problems, hasTriedSubmit, LIMITS);
  const message = useMutationMessage(updateTank, {
    'not-found': t('tanks.errors.notFound'),
  });

  const submit = () => {
    setHasTriedSubmit(true);
    const { shape } = shapeForm;
    if (!hasNoProblems(problems) || shape === null) {
      return;
    }
    updateTank.mutate(
      { tankId: tank.id, input: { name: name.trim(), groupId, shape } },
      {
        onSuccess: () => {
          router.back();
        },
      },
    );
  };

  return (
    <>
      <TextField
        label={t('tankForm.nameLabel')}
        value={name}
        onChangeText={setName}
        error={errors.name}
        maxLength={NAME_MAX_LENGTH}
        autoCapitalize="words"
      />
      {groups.length > 1 ? (
        <>
          <AppText variant="bodyStrong">{t('tankForm.groupLabel')}</AppText>
          <ChoiceList
            options={groups.map((group) => ({ value: group.id, label: group.name }))}
            selectedValue={groupId}
            onChange={setGroupId}
          />
        </>
      ) : null}
      <TankShapeSection form={shapeForm} />
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <PrimaryButton label={t('common.save')} onPress={submit} isBusy={updateTank.isPending} />
    </>
  );
}

export function EditTankScreen() {
  const { t } = useTranslation();
  const { tankId } = useLocalSearchParams<{ tankId: TankId }>();
  const tankQuery = useTank(tankId);

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('tankForm.editTitle')} showBackButton />}
    >
      <QueryContent query={tankQuery}>{(tank) => <EditTankForm tank={tank} />}</QueryContent>
    </Screen>
  );
}
