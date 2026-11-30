/**
 * The "Latest updates" card at the bottom of Home: the newest few alerts with
 * their time, and "View all" into the Notifications tab.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { AppNotification } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import {
  describeNotification,
  NOTIFICATION_APPEARANCE,
} from '@/features/alerts/notification-content';
import { useNotifications } from '@/features/alerts/notification-queries';
import { useOpenNotification } from '@/features/alerts/use-open-notification';
import { useAppLanguage } from '@/i18n/use-app-language';
import { formatClockTime } from '@/lib/format/format-date';
import { spacing } from '@/theme';

/** How many alerts Home shows before "View all". */
const LATEST_UPDATES_COUNT = 3;
const ROW_ICON_SIZE = 18;

function UpdateRow({ notification }: { notification: AppNotification }) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const openNotification = useOpenNotification();
  const appearance = NOTIFICATION_APPEARANCE[notification.type];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        openNotification(notification);
      }}
      style={styles.row}
    >
      <Ionicons name={appearance.icon} size={ROW_ICON_SIZE} color={appearance.color} />
      <AppText variant="label" tone="secondary">
        {formatClockTime(notification.createdAt, language)}
      </AppText>
      <AppText variant="label" style={styles.rowTitle} numberOfLines={1}>
        {describeNotification(notification, t).title}
      </AppText>
    </Pressable>
  );
}

export function LatestUpdates() {
  const { t } = useTranslation();
  const { data } = useNotifications();
  const latest = data?.pages[0]?.items.slice(0, LATEST_UPDATES_COUNT);

  // Errors and loading are shown by the Notifications tab; Home stays calm.
  if (latest === undefined) {
    return null;
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="bodyStrong" accessibilityRole="header" style={styles.headerTitle}>
          {t('home.latestUpdates')}
        </AppText>
        <Pressable
          accessibilityRole="link"
          hitSlop={spacing.sm}
          onPress={() => {
            router.navigate('/notifications');
          }}
        >
          <AppText variant="label" tone="accent">
            {t('home.viewAll')}
          </AppText>
        </Pressable>
      </View>
      {latest.length === 0 ? (
        <AppText variant="label" tone="secondary">
          {t('home.noUpdates')}
        </AppText>
      ) : (
        latest.map((notification) => (
          <UpdateRow key={notification.id} notification={notification} />
        ))
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowTitle: { flex: 1 },
});
