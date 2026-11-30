/**
 * Shape cards plus the size fields for the chosen shape, with a reminder to
 * measure the inside of the tank.
 */
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';

import type { TankShapeForm } from '../use-tank-shape-form';
import { DimensionFields } from './dimension-fields';
import { ShapePicker } from './shape-picker';

export function TankShapeSection({ form }: { form: TankShapeForm }) {
  const { t } = useTranslation();
  return (
    <>
      <AppText variant="bodyStrong">{t('tankForm.shapeLabel')}</AppText>
      <ShapePicker selectedKind={form.kind} onChange={form.setKind} />
      <AppText tone="secondary">{t('tankForm.measureInside')}</AppText>
      <DimensionFields
        kind={form.kind}
        inputs={form.inputs}
        onChange={form.setDimension}
        errors={form.errors}
      />
    </>
  );
}
