/**
 * The sensor on a tank: online or offline, when it last reported, battery,
 * Wi-Fi signal, its ID (printed on its label) and firmware version. Problems
 * are shown in the status colours so they stand out.
 */
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { DeviceSummary } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { useAppLanguage } from '@/i18n/use-app-language';
import { formatTimeAgo } from '@/lib/format/format-date';
import { colors, spacing } from '@/theme';

const SIGNAL_COLORS = {
  strong: colors.statusGood,
  fair: colors.statusMedium,
  weak: colors.statusLow,
} as const;

interface DetailRowProps {
  label: string;
  value: string;
  valueColor?: string;
}

function DetailRow({ label, value, valueColor }: DetailRowProps) {
  return (
    <View accessible style={styles.row}>
      <AppText tone="secondary" style={styles.label}>
        {label}
      </AppText>
      <AppText variant="bodyStrong" style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </AppText>
    </View>
  );
}

export function DeviceStatusCard({ device }: { device: DeviceSummary }) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const notYet = t('tankDetail.device.notYet');

  return (
    <Card style={styles.card}>
      <AppText variant="heading" accessibilityRole="header">
        {t('tankDetail.device.title')}
      </AppText>
      <DetailRow
        label={t('tankDetail.device.connection')}
        value={device.isOnline ? t('tankDetail.device.online') : t('tankDetail.device.offline')}
        valueColor={device.isOnline ? colors.statusGood : colors.statusLow}
      />
      <DetailRow
        label={t('tankDetail.device.lastSeen')}
        value={
          device.lastSeenAt === null
            ? notYet
            : formatTimeAgo(device.lastSeenAt, new Date(), language)
        }
      />
      <DetailRow
        label={t('tankDetail.device.battery')}
        value={t(`tankDetail.device.batteryStatus.${device.batteryStatus}`)}
        valueColor={device.batteryStatus === 'low' ? colors.statusLow : undefined}
      />
      <DetailRow
        label={t('tankDetail.device.signal')}
        value={
          device.signalStrength === null
            ? notYet
            : t(`tankDetail.device.signalStrength.${device.signalStrength}`)
        }
        valueColor={
          device.signalStrength === null ? undefined : SIGNAL_COLORS[device.signalStrength]
        }
      />
      <DetailRow label={t('tankDetail.device.sensorId')} value={device.id} />
      <DetailRow label={t('tankDetail.device.firmware')} value={device.firmwareVersion ?? notYet} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  label: { flex: 1 },
});
