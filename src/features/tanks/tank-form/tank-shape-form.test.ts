import { describe, expect, it } from '@jest/globals';

import { toWesternDigits } from '@/lib/digits';

import {
  buildTankShape,
  dimensionInputsFromShape,
  dimensionProblems,
  validateDimension,
} from './tank-shape-form';

describe('tank shape form', () => {
  it('converts whole centimetres to millimetres for each shape', () => {
    expect(buildTankShape('verticalCylinder', { diameter: '115', height: '193' })).toEqual({
      kind: 'verticalCylinder',
      diameterMm: 1150,
      heightMm: 1930,
    });
    expect(buildTankShape('rectangular', { length: '200', width: '160', height: '125' })).toEqual({
      kind: 'rectangular',
      lengthMm: 2000,
      widthMm: 1600,
      heightMm: 1250,
    });
  });

  it('reads sizes typed with Arabic-Indic digits', () => {
    expect(buildTankShape('horizontalCylinder', { diameter: '٩٠', length: '١٥٧' })).toEqual({
      kind: 'horizontalCylinder',
      diameterMm: 900,
      lengthMm: 1570,
    });
  });

  it('only checks the sizes the chosen shape needs', () => {
    expect(dimensionProblems('verticalCylinder', { diameter: '100' })).toEqual({
      diameter: null,
      height: 'required',
    });
    expect(buildTankShape('verticalCylinder', { diameter: '100' })).toBeNull();
  });

  it('rejects decimals, words and sizes outside 20–1000 cm', () => {
    expect(validateDimension('12.5')).toBe('invalidNumber');
    expect(validateDimension('abc')).toBe('invalidNumber');
    expect(validateDimension('19')).toBe('dimensionOutOfRange');
    expect(validateDimension('1001')).toBe('dimensionOutOfRange');
    expect(validateDimension(' 20 ')).toBeNull();
  });

  it('turns a saved shape back into centimetres for editing', () => {
    const shape = { kind: 'rectangular', lengthMm: 2000, widthMm: 1600, heightMm: 1250 } as const;

    expect(dimensionInputsFromShape(shape)).toEqual({ length: '200', width: '160', height: '125' });
    expect(buildTankShape('rectangular', dimensionInputsFromShape(shape))).toEqual(shape);
  });
});

describe('toWesternDigits', () => {
  it('converts Arabic-Indic and Persian digits and leaves everything else', () => {
    expect(toWesternDigits('٤٨٣٩٢٠')).toBe('483920');
    expect(toWesternDigits('۱۲۳')).toBe('123');
    expect(toWesternDigits('WT-7K2M9Q')).toBe('WT-7K2M9Q');
  });
});
