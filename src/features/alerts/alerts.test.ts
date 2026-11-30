import { beforeAll, describe, expect, it } from '@jest/globals';

import { createMockData } from '@/api/mock/mock-data';
import type { AppNotification, NotificationId } from '@/api/mock';
import { i18n, initI18n } from '@/i18n/i18n';
import { formatPercent } from '@/lib/format/format-number';

import { findLowWaterAlertToShow, takeLowWaterAlertToShow } from './low-water-alert-trigger';
import { describeNotification } from './notification-content';

const { notifications } = createMockData(new Date('2026-11-28T12:00:00.000Z'));

function notificationOfType(type: AppNotification['type']): AppNotification {
  const match = notifications.find((n) => n.type === type);
  if (match === undefined) {
    throw new Error(`Mock data has no ${type} notification`);
  }
  return match;
}

describe('describeNotification', () => {
  beforeAll(async () => {
    await initI18n('en');
  });

  it('fills in the values the API sent', () => {
    const text = describeNotification(notificationOfType('lowWater'), i18n.t);
    expect(text).toEqual({
      title: 'Water is running low!',
      body: `Garden Tank is at ${formatPercent(15)}.`,
    });
  });

  it('formats litres with Western digits and separators', () => {
    const text = describeNotification(notificationOfType('waterStopped'), i18n.t);
    expect(text.body).toBe('2,350 litres were added to My house.');
  });

  it('has Arabic text for every notification type', async () => {
    await i18n.changeLanguage('ar');
    const texts = notifications.map((n) => describeNotification(n, i18n.t));
    for (const text of texts) {
      expect(text.title).toMatch(/[؀-ۿ]/);
    }
    await i18n.changeLanguage('en');
  });
});

describe('low-water alert trigger', () => {
  it('picks the unread low-water alert', () => {
    expect(findLowWaterAlertToShow(notifications, new Set())?.type).toBe('lowWater');
  });

  it('skips alerts that are read or already shown', () => {
    const lowWater = notificationOfType('lowWater');
    expect(findLowWaterAlertToShow(notifications, new Set([lowWater.id]))).toBeUndefined();
    expect(findLowWaterAlertToShow([{ ...lowWater, isRead: true }], new Set())).toBeUndefined();
  });

  it('shows each alert only once per session', () => {
    const lowWater = { ...notificationOfType('lowWater'), id: 'session-test' as NotificationId };
    expect(takeLowWaterAlertToShow([lowWater])).toBe(lowWater);
    expect(takeLowWaterAlertToShow([lowWater])).toBeUndefined();
  });
});
