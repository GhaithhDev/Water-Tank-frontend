import { describe, expect, it } from '@jest/globals';

import { createMockData } from './mock-data';
import type { NotificationType, TankId } from './types';

const NOW = new Date('2026-11-28T12:00:00.000Z');
const data = createMockData(NOW);

function rooftopId(): TankId {
  const rooftop = data.tanks.find((tank) => tank.name === 'Rooftop Tank');
  if (rooftop === undefined) {
    throw new Error('Rooftop tank missing from mock data');
  }
  return rooftop.id;
}

describe('createMockData', () => {
  it('has the three tanks from the project context with their statuses', () => {
    const summary = data.tanks.map((tank) =>
      tank.level.kind === 'measured'
        ? [tank.name, tank.level.percent, tank.level.status]
        : [tank.name],
    );
    expect(summary).toEqual([
      ['Rooftop Tank', 72, 'good'],
      ['Ground Tank', 35, 'medium'],
      ['Garden Tank', 12, 'low'],
    ]);
  });

  it('puts every tank in the single group', () => {
    expect(data.groups).toHaveLength(1);
    expect(data.groups[0]?.tankIds).toEqual(data.tanks.map((tank) => tank.id));
  });

  it('includes a notification of every type, newest first', () => {
    const types = new Set<NotificationType>(data.notifications.map((n) => n.type));
    expect([...types].sort()).toEqual(
      [
        'deviceOffline',
        'lowBattery',
        'lowWater',
        'tankFull',
        'waterArrived',
        'waterStopped',
      ].sort(),
    );
    const times = data.notifications.map((n) => n.createdAt);
    expect(times).toEqual([...times].sort().reverse());
  });

  it('never dates a notification in the future', () => {
    const future = data.notifications.filter((n) => new Date(n.createdAt) > NOW);
    expect(future).toEqual([]);
  });
});

describe('mock level history', () => {
  it('has 25 hourly points over 24 hours, ending at the current level', () => {
    const { points } = data.levelHistory(rooftopId(), '24h');
    expect(points).toHaveLength(25);
    expect(points.at(-1)).toEqual({ at: NOW.toISOString(), levelPercent: 72 });
  });

  it('shows a fill in the last 24 hours', () => {
    const levels = data.levelHistory(rooftopId(), '24h').points.map((p) => p.levelPercent);
    const largestHourlyRise = Math.max(
      ...levels.slice(1).map((level, index) => level - (levels[index] ?? level)),
    );
    expect(largestHourlyRise).toBeGreaterThan(10);
  });

  it('keeps every level between 0 and 100 over a month', () => {
    for (const tank of data.tanks) {
      for (const point of data.levelHistory(tank.id, 'month').points) {
        expect(point.levelPercent).toBeGreaterThanOrEqual(0);
        expect(point.levelPercent).toBeLessThanOrEqual(100);
      }
    }
  });
});
