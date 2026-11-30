/**
 * State for the shape-and-size part of a tank form, shared by editing a tank
 * and the add-tank flow. Sizes typed for one shape are kept when switching
 * shapes, so going back and forth loses nothing.
 */
import { useState } from 'react';

import type { TankShape, TankShapeKind } from '@/api/mock';
import { useFieldErrors } from '@/lib/use-field-errors';

import {
  buildTankShape,
  DIMENSION_MAX_CM,
  DIMENSION_MIN_CM,
  dimensionInputsFromShape,
  dimensionProblems,
  type DimensionInputs,
  type DimensionName,
} from './tank-shape-form';

/** The usual Jordanian rooftop tank, so most people needn't change the shape. */
const DEFAULT_SHAPE_KIND: TankShapeKind = 'verticalCylinder';
const LIMITS = { minCm: DIMENSION_MIN_CM, maxCm: DIMENSION_MAX_CM };

export interface TankShapeForm {
  kind: TankShapeKind;
  setKind: (kind: TankShapeKind) => void;
  inputs: DimensionInputs;
  setDimension: (dimension: DimensionName, text: string) => void;
  /** Messages for the shown fields, once the user has tried to submit. */
  errors: Partial<Record<DimensionName, string | null>>;
  /** The shape to send, or null while a size is missing or invalid. */
  shape: TankShape | null;
}

export function useTankShapeForm(
  initialShape: TankShape | undefined,
  hasTriedSubmit: boolean,
): TankShapeForm {
  const [kind, setKind] = useState<TankShapeKind>(initialShape?.kind ?? DEFAULT_SHAPE_KIND);
  const [inputs, setInputs] = useState<DimensionInputs>(() =>
    initialShape ? dimensionInputsFromShape(initialShape) : {},
  );
  const errors = useFieldErrors(dimensionProblems(kind, inputs), hasTriedSubmit, LIMITS);

  return {
    kind,
    setKind,
    inputs,
    setDimension: (dimension, text) => {
      setInputs((current) => ({ ...current, [dimension]: text }));
    },
    errors,
    shape: buildTankShape(kind, inputs),
  };
}
