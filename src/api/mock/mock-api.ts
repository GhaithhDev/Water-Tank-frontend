/**
 * TEMPORARY (removed in milestone 5): fake read endpoints for the account's
 * tanks, groups, stats and notifications. Each function stands for one
 * planned endpoint (listed in docs/api-needs.md) and returns the same shape
 * that endpoint will. Swapping to the real client changes only the hooks.
 * Changes (add a tank, rename a group, sign in…) are in the other mock-*-api
 * files.
 */
import type { MockData } from './mock-data';
import { notFound, respond } from './mock-server';
import { deliverDueFirstReadings } from './mock-tank-api';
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

/** Page size of the notifications list; the API will choose its own. */
export const NOTIFICATIONS_PAGE_SIZE = 10;

function tanksNow(data: MockData): Tank[] {
  deliverDueFirstReadings(data, new Date());
  return data.tanks;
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
  return respond((data) => ({ items: tanksNow(data), nextCursor: null }));
}

/** GET /v1/tanks/{tankId} */
export function fetchTank(tankId: TankId): Promise<Tank> {
  return respond((data) => tanksNow(data).find((tank) => tank.id === tankId) ?? notFound('tank'));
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

/** A group with no history yet: nothing to estimate, no fills. */
function emptyGroupStats(groupId: GroupId): GroupStats {
  return {
    groupId,
    averageDailyConsumptionLitres: null,
    fillsThisMonth: 0,
    nextWaterArrivalExpectedAt: null,
  };
}

/** GET /v1/groups/{groupId}/stats */
export function fetchGroupStats(groupId: GroupId): Promise<GroupStats> {
  return respond((data) => {
    if (!data.groups.some((group) => group.id === groupId)) {
      notFound('group');
    }
    return data.groupStats.find((stats) => stats.groupId === groupId) ?? emptyGroupStats(groupId);
  });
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
