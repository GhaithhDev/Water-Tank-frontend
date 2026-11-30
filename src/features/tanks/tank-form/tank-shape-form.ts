/**
 * The shape-and-size part of the tank form, without any UI: which sizes each
 * shape needs, checking what the user typed, and turning it into the shape
 * the API expects. People measure tanks in centimetres; the API takes
 * millimetres (CLAUDE.md §5), so whole centimetres are converted here. This
 * is unit conversion, not level or volume maths, which stays in the API.
 */
import type { TankShape, TankShapeKind } from '@/api/mock';
import { toWesternDigits } from '@/lib/digits';
import type { ValidationProblem } from '@/lib/validation';

export type DimensionName = 'diameter' | 'height' | 'length' | 'width';

/** The sizes each shape needs, in the order the form asks for them. */
export const SHAPE_DIMENSIONS: Record<TankShapeKind, readonly DimensionName[]> = {
  verticalCylinder: ['diameter', 'height'],
  horizontalCylinder: ['diameter', 'length'],
  rectangular: ['length', 'width', 'height'],
};

export const TANK_SHAPE_KINDS: readonly TankShapeKind[] = [
  'verticalCylinder',
  'horizontalCylinder',
  'rectangular',
];

/** What the user typed for each size, in centimetres. */
export type DimensionInputs = Partial<Record<DimensionName, string>>;

/** Smallest size accepted, in cm: smaller than any household water tank. */
export const DIMENSION_MIN_CM = 20;
/**
 * Largest size accepted, in cm: 10 m covers big ground cisterns; a bigger
 * number is almost always millimetres typed as centimetres.
 */
export const DIMENSION_MAX_CM = 1000;

const MM_PER_CM = 10;
const WHOLE_NUMBER = /^\d+$/;

function parseCentimetres(text: string | undefined): number | null {
  const normalised = toWesternDigits(text ?? '').trim();
  return WHOLE_NUMBER.test(normalised) ? Number(normalised) : null;
}

export function validateDimension(text: string | undefined): ValidationProblem | null {
  if ((text ?? '').trim() === '') {
    return 'required';
  }
  const centimetres = parseCentimetres(text);
  if (centimetres === null) {
    return 'invalidNumber';
  }
  return centimetres < DIMENSION_MIN_CM || centimetres > DIMENSION_MAX_CM
    ? 'dimensionOutOfRange'
    : null;
}

/** The problem with each size the shape needs; sizes it doesn't need are left out. */
export function dimensionProblems(
  kind: TankShapeKind,
  inputs: DimensionInputs,
): Partial<Record<DimensionName, ValidationProblem | null>> {
  return Object.fromEntries(
    SHAPE_DIMENSIONS[kind].map((dimension) => [dimension, validateDimension(inputs[dimension])]),
  );
}

function millimetres(inputs: DimensionInputs, dimension: DimensionName): number {
  return (parseCentimetres(inputs[dimension]) ?? 0) * MM_PER_CM;
}

/** The shape to send, or null while any size the shape needs is missing or invalid. */
export function buildTankShape(kind: TankShapeKind, inputs: DimensionInputs): TankShape | null {
  const problems = Object.values(dimensionProblems(kind, inputs));
  if (problems.some((problem) => problem !== null)) {
    return null;
  }
  const size = (dimension: DimensionName) => millimetres(inputs, dimension);
  switch (kind) {
    case 'verticalCylinder':
      return { kind, diameterMm: size('diameter'), heightMm: size('height') };
    case 'horizontalCylinder':
      return { kind, diameterMm: size('diameter'), lengthMm: size('length') };
    case 'rectangular':
      return { kind, lengthMm: size('length'), widthMm: size('width'), heightMm: size('height') };
  }
}

function centimetresText(valueMm: number): string {
  return String(Math.round(valueMm / MM_PER_CM));
}

/** A saved shape as form text, for editing a tank. */
export function dimensionInputsFromShape(shape: TankShape): DimensionInputs {
  switch (shape.kind) {
    case 'verticalCylinder':
      return {
        diameter: centimetresText(shape.diameterMm),
        height: centimetresText(shape.heightMm),
      };
    case 'horizontalCylinder':
      return {
        diameter: centimetresText(shape.diameterMm),
        length: centimetresText(shape.lengthMm),
      };
    case 'rectangular':
      return {
        length: centimetresText(shape.lengthMm),
        width: centimetresText(shape.widthMm),
        height: centimetresText(shape.heightMm),
      };
  }
}
