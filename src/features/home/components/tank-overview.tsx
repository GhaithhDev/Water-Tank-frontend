/**
 * The middle of Home for one tank: the level gauge with its percentage, the
 * time-left and volume cards, and the status banner. The time-left card is
 * hidden until the API has an estimate; the app never invents one.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { Tank, TankLevel } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { StatCard } from '@/components/stat-card';
import { TANK_STATUS_COLORS } from '@/features/tanks/tank-status';
import { useAppLanguage } from '@/i18n/use-app-language';
import { formatTimeAgo } from '@/lib/format/format-date';
import { formatPercent, formatWholeNumber } from '@/lib/format/format-number';
import { BORDER_WIDTH_HAIRLINE, radii, spacing } from '@/theme';

import { TankLevelGauge } from './tank-level-gauge';

/** Gauge size in dp; fits a 360 dp-wide phone with the screen padding. */
const GAUGE_SIZE = 240;
const STATUS_ICON_SIZE = 26;

type MeasuredLevel = Extract<TankLevel, { kind: 'measured' }>;

const STATUS_ICONS = {
  good: 'checkmark-circle',
  medium: 'alert-circle',
  low: 'warning',
} as const;

function LevelSummary({ tank, level }: { tank: Tank; level: MeasuredLevel }) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  return (
    <View
      accessible
      accessibilityLabel={t('home.levelA11y', {
        tankName: tank.name,
        percent: formatPercent(level.percent),
      })}
      style={styles.centred}
    >
      <TankLevelGauge
        percent={level.percent}
        color={TANK_STATUS_COLORS[level.status].color}
        size={GAUGE_SIZE}
      />
      <AppText variant="display">{formatPercent(level.percent)}</AppText>
      <AppText variant="bodyStrong">{t('home.currentLevel')}</AppText>
      <AppText variant="caption" tone="muted">
        {t('time.updated', { timeAgo: formatTimeAgo(level.measuredAt, new Date(), language) })}
      </AppText>
    </View>
  );
}

function StatusBanner({ status }: { status: MeasuredLevel['status'] }) {
  const { t } = useTranslation();
  const { color, softColor } = TANK_STATUS_COLORS[status];
  return (
    <View style={[styles.banner, { backgroundColor: softColor, borderColor: color }]}>
      <Ionicons name={STATUS_ICONS[status]} size={STATUS_ICON_SIZE} color={color} />
      <AppText variant="bodyStrong" style={{ color }}>
        {t(`home.status.${status}`)}
      </AppText>
    </View>
  );
}

export function TankOverview({ tank }: { tank: Tank }) {
  const { t } = useTranslation();

  if (tank.level.kind === 'awaitingFirstReading') {
    return (
      <AppText tone="secondary" style={styles.centredText}>
        {t('tanks.awaitingFirstReading')}
      </AppText>
    );
  }

  const { level } = tank;
  return (
    <View style={styles.overview}>
      <LevelSummary tank={tank} level={level} />
      <View style={styles.cardRow}>
        {tank.daysRemainingEstimate !== null ? (
          <StatCard
            icon="water-outline"
            title={t('home.daysRemainingTitle')}
            value={t('home.daysRemainingValue', { count: tank.daysRemainingEstimate })}
          />
        ) : null}
        <StatCard
          icon="beaker-outline"
          title={t('home.volumeTitle')}
          value={t('home.litres', { litres: formatWholeNumber(level.volumeLitres) })}
        />
      </View>
      <StatusBanner status={level.status} />
    </View>
  );
}

const styles = StyleSheet.create({
  overview: { gap: spacing.lg },
  centred: { alignItems: 'center', gap: spacing.xs },
  centredText: { textAlign: 'center' },
  cardRow: { flexDirection: 'row', gap: spacing.md },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
  },
});
