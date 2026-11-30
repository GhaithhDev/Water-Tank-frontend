/**
 * TEMPORARY (removed in milestone 5): produces believable level histories for
 * the mock API. The real history comes from the API's hourly/daily rollups;
 * this only exists so charts have realistic data to draw.
 *
 * It works backwards from the current level: going back in time, a tank was
 * fuller before water was used, and emptier before a fill.
 */
import type { LevelPoint, StatsRange } from './types';

export interface MockFill {
  /** How long ago the fill finished, in hours. */
  endedHoursAgo: number;
  durationHours: number;
  /** How much the level rose during the fill, in percentage points. */
  gainPercent: number;
}

export interface MockTankUsage {
  currentPercent: number;
  /** Average drop in level per hour from household use, in percentage points. */
  usagePercentPerHour: number;
  fills: readonly MockFill[];
}

const MS_PER_HOUR = 3_600_000;

/** Span and spacing of the points for each chart range, in hours. */
const RANGE_SAMPLING: Record<StatsRange, { spanHours: number; stepHours: number }> = {
  '24h': { spanHours: 24, stepHours: 1 },
  week: { spanHours: 7 * 24, stepHours: 6 },
  month: { spanHours: 30 * 24, stepHours: 24 },
};

function isDuringFill(fills: readonly MockFill[], hoursAgo: number): MockFill | undefined {
  return fills.find(
    (fill) => hoursAgo >= fill.endedHoursAgo && hoursAgo < fill.endedHoursAgo + fill.durationHours,
  );
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

/** Level at each whole hour ago, index 0 = now. */
function levelsByHourAgo(usage: MockTankUsage, spanHours: number): number[] {
  const levels = [usage.currentPercent];
  for (let hoursAgo = 0; hoursAgo < spanHours; hoursAgo += 1) {
    const newerLevel = levels[hoursAgo] ?? usage.currentPercent;
    const fill = isDuringFill(usage.fills, hoursAgo);
    const change = fill ? -fill.gainPercent / fill.durationHours : usage.usagePercentPerHour;
    levels.push(clampPercent(newerLevel + change));
  }
  return levels;
}

export function buildLevelHistory(
  usage: MockTankUsage,
  range: StatsRange,
  now: Date,
): LevelPoint[] {
  const { spanHours, stepHours } = RANGE_SAMPLING[range];
  const levels = levelsByHourAgo(usage, spanHours);
  const points: LevelPoint[] = [];
  for (let hoursAgo = spanHours; hoursAgo >= 0; hoursAgo -= stepHours) {
    points.push({
      at: new Date(now.getTime() - hoursAgo * MS_PER_HOUR).toISOString(),
      levelPercent: Math.round(levels[hoursAgo] ?? usage.currentPercent),
    });
  }
  return points;
}
