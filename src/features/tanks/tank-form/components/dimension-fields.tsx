/**
 * The size fields for the chosen tank shape, in centimetres, measured on the
 * inside of the tank. Only the sizes that shape needs are shown.
 */
import { useTranslation } from 'react-i18next';

import type { TankShapeKind } from '@/api/mock';
import { TextField } from '@/components/text-field';

import { SHAPE_DIMENSIONS, type DimensionInputs, type DimensionName } from '../tank-shape-form';

/** Longest number a size field accepts: four digits covers the 1000 cm maximum. */
const DIMENSION_MAX_DIGITS = 4;

interface DimensionFieldsProps {
  kind: TankShapeKind;
  inputs: DimensionInputs;
  onChange: (dimension: DimensionName, text: string) => void;
  errors: Partial<Record<DimensionName, string | null>>;
}

export function DimensionFields({ kind, inputs, onChange, errors }: DimensionFieldsProps) {
  const { t } = useTranslation();
  return SHAPE_DIMENSIONS[kind].map((dimension) => (
    <TextField
      key={dimension}
      label={t(`tankForm.dimensions.${dimension}`)}
      hint={t(`tankForm.dimensionHints.${dimension}`)}
      value={inputs[dimension] ?? ''}
      onChangeText={(text) => {
        onChange(dimension, text);
      }}
      error={errors[dimension] ?? null}
      keyboardType="number-pad"
      maxLength={DIMENSION_MAX_DIGITS}
    />
  ));
}
