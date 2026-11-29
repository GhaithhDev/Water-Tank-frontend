/**
 * One alert in the notifications list: a coloured icon, how long ago, the
 * title and text, and a "New" badge while unread. Light card, as in the design.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { AppNotification } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Pill } from '@/components/pill';
import { useAppLanguage } from '@/i18n/use-app-language';
import { formatTimeAgo } from '@/lib/format/format-date';
import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { describeNotification, NOTIFICATION_APPEARANCE } from '../notification-content';

const ICON_CIRCLE_SIZE = 48;
const ICON_SIZE = 26;
/** Light cards darken slightly while pressed. */
const PRESSED_OPACITY = 0.85;

interface NotificationRowProps {
  notification: AppNotification;
  onPress: (notification: AppNotification) => void;
}

export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const { title, body } = describeNotification(notification, t);
  const appearance = NOTIFICATION_APPEARANCE[notification.type];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        onPress(notification);
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.iconCircle, { backgroundColor: appearance.softColor }]}>
        <Ionicons name={appearance.icon} size={ICON_SIZE} color={appearance.color} />
      </View>
      <View style={styles.text}>
        <View style={styles.topLine}>
          <AppText variant="caption" tone="onLightSecondary" style={styles.time}>
            {formatTimeAgo(notification.createdAt, new Date(), language)}
          </AppText>
          {notification.isRead ? null : (
            <Pill
              label={t('notifications.new')}
              color={colors.textPrimary}
              backgroundColor={colors.statusGood}
            />
          )}
        </View>
        <AppText variant="bodyStrong" tone="onLight">
          {title}
        </AppText>
        <AppText variant="label" tone="onLightSecondary">
          {body}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceLightBorder,
    backgroundColor: colors.surfaceLight,
  },
  pressed: { opacity: PRESSED_OPACITY },
  iconCircle: {
    width: ICON_CIRCLE_SIZE,
    height: ICON_CIRCLE_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: spacing.xxs },
  topLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  time: { flex: 1 },
});
