/**
 * What each kind of notification looks like in the app: its icon, colour,
 * title and body in the current language. The API sends the type and the
 * values; the words come from our translations, so the list follows the
 * user's language even for alerts received before a language switch.
 */
import type Ionicons from '@expo/vector-icons/Ionicons';
import type { TFunction } from 'i18next';
import type { ComponentProps } from 'react';

import type { AppNotification, NotificationType } from '@/api/mock';
import { formatPercent, formatWholeNumber } from '@/lib/format/format-number';
import { colors } from '@/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

/** A "tank full" alert always means the tank reached 100%. */
const FULL_TANK_PERCENT = 100;

interface NotificationAppearance {
  icon: IoniconName;
  color: string;
  softColor: string;
}

export const NOTIFICATION_APPEARANCE: Record<NotificationType, NotificationAppearance> = {
  waterArrived: { icon: 'water', color: colors.accent, softColor: colors.accentSoft },
  waterStopped: {
    icon: 'information-circle',
    color: colors.textSecondary,
    softColor: colors.surfacePressed,
  },
  tankFull: {
    icon: 'checkmark-circle',
    color: colors.statusGood,
    softColor: colors.statusGoodSoft,
  },
  lowWater: { icon: 'warning', color: colors.statusMedium, softColor: colors.statusMediumSoft },
  lowBattery: {
    icon: 'battery-dead',
    color: colors.statusMedium,
    softColor: colors.statusMediumSoft,
  },
  deviceOffline: {
    icon: 'cloud-offline',
    color: colors.statusLow,
    softColor: colors.statusLowSoft,
  },
};

export interface NotificationText {
  title: string;
  body: string;
}

export function describeNotification(
  notification: AppNotification,
  t: TFunction,
): NotificationText {
  switch (notification.type) {
    case 'waterArrived':
      return {
        title: t('notifications.types.waterArrived.title'),
        body: t('notifications.types.waterArrived.body', { groupName: notification.groupName }),
      };
    case 'waterStopped':
      return {
        title: t('notifications.types.waterStopped.title'),
        body: t('notifications.types.waterStopped.body', {
          groupName: notification.groupName,
          litres: formatWholeNumber(notification.addedLitres),
        }),
      };
    case 'tankFull':
      return {
        title: t('notifications.types.tankFull.title'),
        body: t('notifications.types.tankFull.body', {
          tankName: notification.tankName,
          percent: formatPercent(FULL_TANK_PERCENT),
        }),
      };
    case 'lowWater':
      return {
        title: t('notifications.types.lowWater.title'),
        body: t('notifications.types.lowWater.body', {
          tankName: notification.tankName,
          percent: formatPercent(notification.levelPercent),
        }),
      };
    case 'lowBattery':
      return {
        title: t('notifications.types.lowBattery.title'),
        body: t('notifications.types.lowBattery.body', { tankName: notification.tankName }),
      };
    case 'deviceOffline':
      return {
        title: t('notifications.types.deviceOffline.title'),
        body: t('notifications.types.deviceOffline.body', { tankName: notification.tankName }),
      };
  }
}
