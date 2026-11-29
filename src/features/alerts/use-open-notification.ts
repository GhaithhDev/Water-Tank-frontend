/**
 * What tapping a notification does, wherever it is listed: marks it read and,
 * for a low-water alert, opens the low-water modal.
 */
import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import type { AppNotification } from '@/api/mock';

import { takeLowWaterAlertToShow } from './low-water-alert-trigger';
import { useMarkNotificationRead, useNotifications } from './notification-queries';

function openLowWaterAlert(notification: AppNotification): void {
  router.push({ pathname: '/low-water-alert', params: { notificationId: notification.id } });
}

export function useOpenNotification(): (notification: AppNotification) => void {
  const { mutate: markRead } = useMarkNotificationRead();
  return useCallback(
    (notification: AppNotification) => {
      if (notification.type === 'lowWater') {
        // The modal marks it read when the user presses "Got it".
        openLowWaterAlert(notification);
        return;
      }
      if (!notification.isRead) {
        markRead(notification.id);
      }
    },
    [markRead],
  );
}

/** Pops up the low-water modal for a new low-water alert (see the trigger rules). */
export function useLowWaterAlertPopup(): void {
  const { data } = useNotifications();
  const newestNotifications = data?.pages[0]?.items;

  useEffect(() => {
    if (newestNotifications === undefined) {
      return;
    }
    const alert = takeLowWaterAlertToShow(newestNotifications);
    if (alert) {
      openLowWaterAlert(alert);
    }
  }, [newestNotifications]);
}
