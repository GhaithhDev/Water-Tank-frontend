// Kept apart from mock-api.test.ts: these tests change the shared mock data,
// and Jest gives each test file its own copy of the modules.
import { describe, expect, it } from '@jest/globals';

import {
  deleteAllNotifications,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markNotificationRead,
} from './mock-api';
import type { NotificationId } from './types';

describe('mock API mutations', () => {
  it('marks one notification as read', async () => {
    const before = await fetchUnreadNotificationCount();
    const firstUnread = (await fetchNotifications(null)).items.find((n) => !n.isRead);
    if (firstUnread === undefined) {
      throw new Error('Mock data should start with an unread notification');
    }

    await markNotificationRead(firstUnread.id);

    expect((await fetchUnreadNotificationCount()).unreadCount).toBe(before.unreadCount - 1);
  });

  it('answers 404 when marking an unknown notification', async () => {
    await expect(markNotificationRead('missing' as NotificationId)).rejects.toMatchObject({
      status: 404,
    });
  });

  it('clears every notification', async () => {
    await deleteAllNotifications();

    expect((await fetchNotifications(null)).items).toEqual([]);
    expect((await fetchUnreadNotificationCount()).unreadCount).toBe(0);
  });
});
