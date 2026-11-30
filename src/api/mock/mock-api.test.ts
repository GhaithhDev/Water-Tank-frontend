import { afterEach, describe, expect, it } from '@jest/globals';

import {
  fetchNotifications,
  fetchTank,
  fetchTanks,
  fetchUnreadNotificationCount,
  NOTIFICATIONS_PAGE_SIZE,
} from './mock-api';
import { MockApiError } from './mock-server';
import { setMockScenario } from './mock-scenario';
import type { AppNotification, TankId } from './types';

async function fetchAllNotifications(): Promise<AppNotification[]> {
  const all: AppNotification[] = [];
  let cursor: string | null = null;
  do {
    const page = await fetchNotifications(cursor);
    all.push(...page.items);
    cursor = page.nextCursor;
  } while (cursor !== null);
  return all;
}

describe('mock API', () => {
  afterEach(() => {
    setMockScenario('normal');
  });

  it('pages through every notification exactly once', async () => {
    const firstPage = await fetchNotifications(null);
    const all = await fetchAllNotifications();

    expect(firstPage.items).toHaveLength(NOTIFICATIONS_PAGE_SIZE);
    expect(all.length).toBeGreaterThan(NOTIFICATIONS_PAGE_SIZE);
    expect(new Set(all.map((n) => n.id)).size).toBe(all.length);
  });

  it('counts unread notifications', async () => {
    const all = await fetchAllNotifications();
    const { unreadCount } = await fetchUnreadNotificationCount();

    expect(unreadCount).toBe(all.filter((n) => !n.isRead).length);
    expect(unreadCount).toBeGreaterThan(0);
  });

  it('returns copies, so callers cannot change the mock data', async () => {
    const first = await fetchTanks();
    first.items.length = 0;

    expect((await fetchTanks()).items).toHaveLength(3);
  });

  it('answers 404 for an unknown tank', async () => {
    await expect(fetchTank('tank-unknown' as TankId)).rejects.toMatchObject({ status: 404 });
  });

  it('returns no tanks in the empty scenario', async () => {
    setMockScenario('empty');

    expect((await fetchTanks()).items).toEqual([]);
  });

  it('fails every request in the error scenario', async () => {
    setMockScenario('error');

    await expect(fetchTanks()).rejects.toBeInstanceOf(MockApiError);
  });
});
