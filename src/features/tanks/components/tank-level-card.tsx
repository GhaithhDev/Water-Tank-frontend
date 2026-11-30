/**
 * The top of a tank's detail screen: the drawn tank filled to its level, the
 * percentage, litres out of the capacity, the status and when it was
 * measured. Before the first reading it says so and shows the capacity.
 */
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { Tank } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Pill } from '@/components/pill';
import { useAppLanguage } from '@/i18n/use-app-language';
import { formatTimeAgo } from '@/lib/format/format-date';
import { formatPercent, formatWholeNumber } from '@/lib/format/format-number';
import { spacing } from '@/theme';

import { TANK_STATUS_COLORS } from '../tank-status';
import { levelAppearance } from './tank-row';
import { TankIcon } from './tank-icon';

/** Width of the drawn tank in dp; big enough to read the level at a glance. */
const TANK_ICON_SIZE = 88;

function LevelText({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const capacity = formatWholeNumber(tank.capacityLitres);

  if (tank.level.kind === 'awaitingFirstReading') {
    return (
      <>
        <AppText variant="bodyStrong">{t('tanks.awaitingFirstReading')}</AppText>
        <AppText tone="secondary">{t('tankDetail.capacity', { capacity })}</AppText>
      </>
    );
  }
  const { level } = tank;
  const { color, softColor } = TANK_STATUS_COLORS[level.status];
  return (
    <>
      <AppText variant="title">{formatPercent(level.percent)}</AppText>
      <AppText tone="secondary">
        {t('tankDetail.volumeOfCapacity', {
          volume: formatWholeNumber(level.volumeLitres),
          capacity,
        })}
      </AppText>
      <Pill label={t(`tanks.status.${level.status}`)} color={color} backgroundColor={softColor} />
      <AppText variant="caption" tone="muted">
        {t('time.updated', { timeAgo: formatTimeAgo(level.measuredAt, new Date(), language) })}
      </AppText>
    </>
  );
}

export function TankLevelCard({ tank }: { tank: Tank }) {
  const { percent, color } = levelAppearance(tank);
  return (
    <Card>
      <View accessible style={styles.row}>
        <TankIcon percent={percent} fillColor={color} size={TANK_ICON_SIZE} />
        <View style={styles.text}>
          <LevelText tank={tank} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  text: { flex: 1, gap: spacing.xs },
});
