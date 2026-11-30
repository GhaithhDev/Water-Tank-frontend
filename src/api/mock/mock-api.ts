/**
 * TEMPORARY (removed in milestone 5): fake API calls the feature hooks use
 * until the generated client exists. Each function stands for one planned
 * endpoint (listed in docs/api-needs.md) and returns the same shape that
 * endpoint will. Swapping to the real client changes only the hooks.
 */
import { createEmptyMockData, createMockData, type MockData } from './mock-data';
import { getMockScenario, MOCK_RESPONSE_DELAY_MS } from './mock-scenario';
import type {
  AppNotification,
  CurrentUser,
  Group,
  GroupId,
  GroupStats,
  NotificationId,
  Page,
  StatsRange,
  Tank,
  TankId,
  TankLevelHistory,
  UnreadNotificationCount,
} from './types';

/** Stands in for an HTTP error response from the API. */
export class MockApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'MockApiError';
  }
}

const HTTP_NOT_FOUND = 404;
const HTTP_SERVICE_UNAVAILABLE = 503;

/** Page size of the notifications list; the API will choose its own. */
export const NOTIFICATIONS_PAGE_SIZE = 10;

// Built once when the app starts, so times are relative to app start.
const householdData = createMockData(new Date());
const emptyData = createEmptyMockData();

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** Simulates a network round trip, then returns a copy as JSON would. */
async function respond<Result>(produce: (data: MockData) => Result): Promise<Result> {
  const scenario = getMockScenario();
  await wait(MOCK_RESPONSE_DELAY_MS[scenario]);
  if (scenario === 'error') {
    throw new MockApiError(HTTP_SERVICE_UNAVAILABLE, 'Mock API: simulated server error');
  }
  const result = produce(scenario === 'empty' ? emptyData : householdData);
  // Mutations return nothing; JSON has no "undefined", so pass it through.
  return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as Result);
}

function notFound(what: string): never {
  throw new MockApiError(HTTP_NOT_FOUND, `Mock API: ${what} not found`);
}

/** GET /v1/me */
export function fetchCurrentUser(): Promise<CurrentUser> {
  return respond((data) => data.currentUser);
}

/** GET /v1/groups */
export function fetchGroups(): Promise<Page<Group>> {
  return respond((data) => ({ items: data.groups, nextCursor: null }));
}

/** GET /v1/tanks */
export function fetchTanks(): Promise<Page<Tank>> {
  return respond((data) => ({ items: data.tanks, nextCursor: null }));
}

/** GET /v1/tanks/{tankId} */
export function fetchTank(tankId: TankId): Promise<Tank> {
  return respond((data) => data.tanks.find((tank) => tank.id === tankId) ?? notFound('tank'));
}

/** GET /v1/tanks/{tankId}/level-history?range= */
export function fetchTankLevelHistory(
  tankId: TankId,
  range: StatsRange,
): Promise<TankLevelHistory> {
  return respond((data) => {
    if (!data.tanks.some((tank) => tank.id === tankId)) {
      notFound('tank');
    }
    return data.levelHistory(tankId, range);
  });
}

/** GET /v1/groups/{groupId}/stats */
export function fetchGroupStats(groupId: GroupId): Promise<GroupStats> {
  return respond(
    (data) => data.groupStats.find((stats) => stats.groupId === groupId) ?? notFound('group'),
  );
}

/** GET /v1/notifications?cursor= (newest first) */
export function fetchNotifications(cursor: string | null): Promise<Page<AppNotification>> {
  return respond((data) => {
    const start = cursor === null ? 0 : Number(cursor);
    const end = start + NOTIFICATIONS_PAGE_SIZE;
    return {
      items: data.notifications.slice(start, end),
      nextCursor: end < data.notifications.length ? String(end) : null,
    };
  });
}

/** GET /v1/notifications/unread-count */
export function fetchUnreadNotificationCount(): Promise<UnreadNotificationCount> {
  return respond((data) => ({
    unreadCount: data.notifications.filter((notification) => !notification.isRead).length,
  }));
}

/** POST /v1/notifications/{notificationId}/read */
export function markNotificationRead(notificationId: NotificationId): Promise<void> {
  return respond((data) => {
    const notification =
      data.notifications.find((candidate) => candidate.id === notificationId) ??
      notFound('notification');
    notification.isRead = true;
  });
}

/** DELETE /v1/notifications (clears the whole in-app list for the account) */
export function deleteAllNotifications(): Promise<void> {
  return respond((data) => {
    data.notifications.splice(0, data.notifications.length);
  });
}
