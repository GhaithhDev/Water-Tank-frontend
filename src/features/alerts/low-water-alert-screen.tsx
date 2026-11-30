/**
 * The low-water alert modal: "Water is running low! Garden Tank is at 15%"
 * with "Got it", which marks the alert read and closes the modal. It reads
 * the alert from the notifications list already loaded, by the id in the URL.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PrimaryButton } from '@/components/primary-button';
import { formatPercent } from '@/lib/format/format-number';
import { colors, radii, spacing } from '@/theme';

import { useMarkNotificationRead, useNotifications } from './notification-queries';

const WARNING_ICON_SIZE = 72;

function closeModal(): void {
  if (router.canGoBack()) {
    router.back();
  }
}

export function LowWaterAlertScreen() {
  const { t } = useTranslation();
  const { notificationId } = useLocalSearchParams<{ notificationId: string }>();
  const { data } = useNotifications();
  const { mutate: markRead } = useMarkNotificationRead();

  const alert = data?.pages
    .flatMap((page) => page.items)
    .find((notification) => notification.id === notificationId);
  const lowWaterAlert = alert?.type === 'lowWater' ? alert : undefined;

  // Opened for an alert that no longer exists (e.g. the list was cleared).
  useEffect(() => {
    if (data !== undefined && lowWaterAlert === undefined) {
      closeModal();
    }
  }, [data, lowWaterAlert]);

  if (lowWaterAlert === undefined) {
    return <View style={styles.overlay} />;
  }

  const acknowledge = () => {
    markRead(lowWaterAlert.id);
    closeModal();
  };

  return (
    <View style={styles.overlay}>
      <View accessibilityViewIsModal style={styles.card}>
        <Ionicons name="warning" size={WARNING_ICON_SIZE} color={colors.statusMedium} />
        <AppText variant="title" tone="onLight" accessibilityRole="header" style={styles.centred}>
          {t('lowWaterAlert.title')}
        </AppText>
        <AppText tone="onLightSecondary" style={styles.centred}>
          {t('lowWaterAlert.message', {
            tankName: lowWaterAlert.tankName,
            percent: formatPercent(lowWaterAlert.levelPercent),
          })}
        </AppText>
        <View style={styles.button}>
          <PrimaryButton label={t('common.gotIt')} onPress={acknowledge} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xxl,
    backgroundColor: colors.overlay,
  },
  card: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xxl,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceLight,
  },
  centred: { textAlign: 'center' },
  button: { alignSelf: 'stretch', marginTop: spacing.sm },
});
