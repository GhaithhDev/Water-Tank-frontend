import { describe, expect, it } from '@jest/globals';

import type { LevelPoint } from '@/api/mock';

import { buildChartGeometry, evenlySpacedIndexes, type ChartArea } from './chart-geometry';

const AREA: ChartArea = {
  width: 220,
  height: 120,
  padding: { top: 10, bottom: 10, start: 20, end: 0 },
};

const POINTS: LevelPoint[] = [
  { at: '2026-11-28T00:00:00.000Z', levelPercent: 0 },
  { at: '2026-11-28T12:00:00.000Z', levelPercent: 50 },
  { at: '2026-11-29T00:00:00.000Z', levelPercent: 100 },
];

describe('buildChartGeometry', () => {
  it('places points by time across the plot and by level up the plot', () => {
    const { linePath } = buildChartGeometry(POINTS, AREA, 3);
    expect(linePath).toBe('M20.0 110.0 L120.0 60.0 L220.0 10.0');
  });

  it('closes the area down to the 0% line', () => {
    const { areaPath } = buildChartGeometry(POINTS, AREA, 3);
    expect(areaPath).toBe('M20.0 110.0 L120.0 60.0 L220.0 10.0 L220.0 110.0 L20.0 110.0 Z');
  });

  it('puts gridlines at 0, 50 and 100%', () => {
    const { gridLines } = buildChartGeometry(POINTS, AREA, 3);
    expect(gridLines).toEqual([
      { percent: 0, y: 110 },
      { percent: 50, y: 60 },
      { percent: 100, y: 10 },
    ]);
  });

  it('keeps out-of-range levels inside the plot', () => {
    const { linePath } = buildChartGeometry(
      [
        { at: '2026-11-28T00:00:00.000Z', levelPercent: -5 },
        { at: '2026-11-28T01:00:00.000Z', levelPercent: 130 },
      ],
      AREA,
      2,
    );
    expect(linePath).toBe('M20.0 110.0 L220.0 10.0');
  });

  it('draws nothing for an empty history', () => {
    const geometry = buildChartGeometry([], AREA, 5);
    expect(geometry.linePath).toBe('');
    expect(geometry.areaPath).toBe('');
    expect(geometry.timeLabels).toEqual([]);
  });
});

describe('evenlySpacedIndexes', () => {
  it('always includes the first and last point', () => {
    expect(evenlySpacedIndexes(25, 5)).toEqual([0, 6, 12, 18, 24]);
  });

  it('uses every point when there are fewer than requested', () => {
    expect(evenlySpacedIndexes(3, 5)).toEqual([0, 1, 2]);
  });
});
