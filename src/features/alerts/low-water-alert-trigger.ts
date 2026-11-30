/**
 * Decides when the low-water modal pops up: for the newest unread low-water
 * alert, once per app session. Pressing "Got it" marks it read, so it doesn't
 * return; dismissing it any other way leaves it unread in the list, but it
 * won't pop up again until the app restarts.
 */
import type { AppNotification, NotificationId } from '@/api/mock';

const shownThisSession = new Set<NotificationId>();

export type LowWaterNotification = Extract<AppNotification, { type: 'lowWater' }>;

export function findLowWaterAlertToShow(
  notifications: readonly AppNotification[],
  alreadyShown: ReadonlySet<NotificationId>,
): LowWaterNotification | undefined {
  return notifications.find(
    (notification): notification is LowWaterNotification =>
      notification.type === 'lowWater' &&
      !notification.isRead &&
      !alreadyShown.has(notification.id),
  );
}

/** Returns the alert to show now, if any, and remembers it as shown. */
export function takeLowWaterAlertToShow(
  notifications: readonly AppNotification[],
): LowWaterNotification | undefined {
  const alert = findLowWaterAlertToShow(notifications, shownThisSession);
  if (alert) {
    shownThisSession.add(alert.id);
  }
  return alert;
}
