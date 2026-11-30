/**
 * One tank in a list (My Tanks, the tank picker on Home): a drawn tank icon,
 * its name, level, status and a coloured bar. Ends with a chevron, or with a
 * tick when it's the tank currently shown on Home.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Tank } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { DirectionalIcon } from '@/components/directional-icon';
import { ProgressBar } from '@/components/progress-bar';
import { formatPercent } from '@/lib/format/format-number';
import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { TANK_STATUS_COLORS } from '../tank-status';
import { TankIcon } from './tank-icon';

const TANK_ICON_SIZE = 56;
const END_ICON_SIZE = 22;
const STATUS_DOT_SIZE = 10;

function TankLevelLine({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  if (tank.level.kind === 'awaitingFirstReading') {
    return (
      <AppText variant="label" tone="secondary">
        {t('tanks.awaitingFirstReading')}
      </AppText>
    );
  }
  const { color } = TANK_STATUS_COLORS[tank.level.status];
  return (
    <View style={styles.levelLine}>
      <AppText variant="heading">{formatPercent(tank.level.percent)}</AppText>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <AppText variant="label" style={{ color }}>
        {t(`tanks.status.${tank.level.status}`)}
      </AppText>
    </View>
  );
}

/** Fill level and colour for the icon and bar; grey and empty before the first reading. */
export function levelAppearance(tank: Tank): { percent: number | null; color: string } {
  if (tank.level.kind === 'awaitingFirstReading') {
    return { percent: null, color: colors.textMuted };
  }
  return { percent: tank.level.percent, color: TANK_STATUS_COLORS[tank.level.status].color };
}

interface TankRowProps {
  tank: Tank;
  onPress: () => void;
  accessibilityHint: string;
  /** Shows a tick instead of the chevron. */
  isSelected?: boolean;
}

export function TankRow({ tank, onPress, accessibilityHint, isSelected = false }: TankRowProps) {
  const { percent, color } = levelAppearance(tank);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        isSelected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <TankIcon percent={percent} fillColor={color} size={TANK_ICON_SIZE} />
      <View style={styles.rowText}>
        <AppText variant="bodyStrong">{tank.name}</AppText>
        <TankLevelLine tank={tank} />
        <ProgressBar percent={percent ?? 0} color={color} />
      </View>
      {isSelected ? (
        <Ionicons name="checkmark-circle" size={END_ICON_SIZE} color={colors.accent} />
      ) : (
        <DirectionalIcon name="chevron-forward" size={END_ICON_SIZE} color={colors.textSecondary} />
      )}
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
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.accent },
  pressed: { backgroundColor: colors.surfacePressed },
  rowText: { flex: 1, gap: spacing.xs },
  levelLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusDot: { width: STATUS_DOT_SIZE, height: STATUS_DOT_SIZE, borderRadius: radii.pill },
});
