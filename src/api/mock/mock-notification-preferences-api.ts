/**
 * TEMPORARY (removed in milestone 5): fake endpoints for which alert
 * categories are pushed to the signed-in user's phones.
 */
import { respond } from './mock-server';
import type { NotificationPreferences } from './types';

/** GET /v1/me/notification-preferences */
export function fetchNotificationPreferences(): Promise<NotificationPreferences> {
  return respond((data) => data.notificationPreferences);
}

/** PATCH /v1/me/notification-preferences — changes only the categories sent. */
export function updateNotificationPreferences(
  changes: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  return respond((data) => {
    data.notificationPreferences = { ...data.notificationPreferences, ...changes };
    return data.notificationPreferences;
  });
}
