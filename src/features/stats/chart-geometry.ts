/**
 * Turns level points into SVG drawing instructions for the level chart: the
 * line, the filled area under it, and where the time labels go. Pure maths on
 * screen coordinates only; the values themselves come from the API.
 * See docs/adr/0001-chart-library.md for why we draw charts ourselves.
 */
import type { LevelPoint } from '@/api/mock';

export interface ChartArea {
  /** Size of the whole drawing, in dp. */
  width: number;
  height: number;
  /** Space kept free around the plot for axis labels, in dp. */
  padding: { top: number; bottom: number; start: number; end: number };
}

export interface ChartGeometry {
  linePath: string;
  areaPath: string;
  /** Vertical position of 0%, 50% and 100%, for gridlines and labels. */
  gridLines: { percent: number; y: number }[];
  /** Points that get a time label under the axis, with their x position. */
  timeLabels: { at: string; x: number }[];
}

const GRID_PERCENTS = [0, 50, 100];

function toPlotX(time: number, firstTime: number, timeSpan: number, area: ChartArea): number {
  const plotWidth = area.width - area.padding.start - area.padding.end;
  const fraction = timeSpan === 0 ? 0 : (time - firstTime) / timeSpan;
  return area.padding.start + fraction * plotWidth;
}

function toPlotY(percent: number, area: ChartArea): number {
  const plotHeight = area.height - area.padding.top - area.padding.bottom;
  const clampedPercent = Math.min(100, Math.max(0, percent));
  return area.padding.top + (1 - clampedPercent / 100) * plotHeight;
}

/** Indexes of `count` points spread evenly from the first to the last. */
export function evenlySpacedIndexes(pointCount: number, count: number): number[] {
  if (pointCount === 0) {
    return [];
  }
  if (pointCount <= count) {
    return Array.from({ length: pointCount }, (_, index) => index);
  }
  return Array.from({ length: count }, (_, index) =>
    Math.round((index * (pointCount - 1)) / (count - 1)),
  );
}

export function buildChartGeometry(
  points: readonly LevelPoint[],
  area: ChartArea,
  timeLabelCount: number,
): ChartGeometry {
  const times = points.map((point) => new Date(point.at).getTime());
  const firstTime = times[0] ?? 0;
  const timeSpan = (times.at(-1) ?? firstTime) - firstTime;
  const coordinates = points.map((point, index) => ({
    x: toPlotX(times[index] ?? firstTime, firstTime, timeSpan, area),
    y: toPlotY(point.levelPercent, area),
  }));

  const linePath = coordinates
    .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const baselineY = toPlotY(0, area);
  const first = coordinates[0];
  const last = coordinates.at(-1);
  const areaPath =
    first && last
      ? `${linePath} L${last.x.toFixed(1)} ${baselineY.toFixed(1)} L${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`
      : '';

  return {
    linePath,
    areaPath,
    gridLines: GRID_PERCENTS.map((percent) => ({ percent, y: toPlotY(percent, area) })),
    timeLabels: evenlySpacedIndexes(points.length, timeLabelCount).flatMap((index) => {
      const point = points[index];
      const coordinate = coordinates[index];
      return point && coordinate ? [{ at: point.at, x: coordinate.x }] : [];
    }),
  };
}
