/**
 * Add tank, step 3: the tank's shape and inside sizes, which the API needs to
 * turn the sensor's distance into litres. "Add tank" creates the tank here;
 * the remaining steps connect the sensor, so going back no longer re-creates
 * anything.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TankShapeSection } from '@/features/tanks/tank-form/components/tank-shape-section';
import { useTankShapeForm } from '@/features/tanks/tank-form/use-tank-shape-form';
import { useMutationMessage } from '@/lib/use-mutation-message';

import { StepIntro } from './components/step-intro';
import { useCreateDraftedTank } from './use-create-drafted-tank';

export function ShapeStepScreen() {
  const { t } = useTranslation();
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const shapeForm = useTankShapeForm(undefined, hasTriedSubmit);
  const { create, isPending, failedMutation } = useCreateDraftedTank();
  const message = useMutationMessage(failedMutation, {
    'invalid-claim': t('addTank.scan.errors.invalidClaim'),
    'device-already-claimed': t('addTank.scan.errors.alreadyClaimed'),
  });

  const submit = () => {
    setHasTriedSubmit(true);
    const { shape } = shapeForm;
    if (shape === null) {
      return;
    }
    create(shape).then(
      () => {
        // The tank exists now: leave no way "back" into the steps that made it.
        router.dismissAll();
        router.replace('/add-tank/wifi');
      },
      () => {
        // Shown through `message`; nothing else to do.
      },
    );
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('addTank.title')} showBackButton />}
    >
      <StepIntro
        step={3}
        title={t('addTank.shape.title')}
        description={t('addTank.shape.description')}
      />
      <TankShapeSection form={shapeForm} />
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <PrimaryButton label={t('addTank.shape.submit')} onPress={submit} isBusy={isPending} />
    </Screen>
  );
}
