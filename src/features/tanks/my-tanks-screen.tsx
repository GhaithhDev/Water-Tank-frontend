/**
 * My Tanks, opened from Home and Settings: every tank with a drawn tank icon,
 * its level, status and a coloured bar. Tapping a tank shows it on Home.
 * Adding a tank is milestone 3, so "+" and "Add new tank" say "coming soon".
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Tank } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { showComingSoon } from '@/components/coming-soon';
import { DirectionalIcon } from '@/components/directional-icon';
import { IconButton } from '@/components/icon-button';
import { OfflineBanner } from '@/components/offline-banner';
import { ProgressBar } from '@/components/progress-bar';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { MessageState } from '@/components/state-views';
import { formatPercent } from '@/lib/format/format-number';
import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { TankIcon } from './components/tank-icon';
import { useSelectTank } from './selected-tank';
import { TANK_STATUS_COLORS } from './tank-status';
import { useTanks } from './tank-queries';

const TANK_ICON_SIZE = 56;
const CHEVRON_SIZE = 22;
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
function levelAppearance(tank: Tank): { percent: number | null; color: string } {
  if (tank.level.kind === 'awaitingFirstReading') {
    return { percent: null, color: colors.textMuted };
  }
  return { percent: tank.level.percent, color: TANK_STATUS_COLORS[tank.level.status].color };
}

function TankRow({ tank, onPress }: { tank: Tank; onPress: () => void }) {
  const { t } = useTranslation();
  const { percent, color } = levelAppearance(tank);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t('tanks.showOnHome')}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <TankIcon percent={percent} fillColor={color} size={TANK_ICON_SIZE} />
      <View style={styles.rowText}>
        <AppText variant="bodyStrong">{tank.name}</AppText>
        <TankLevelLine tank={tank} />
        <ProgressBar percent={percent ?? 0} color={color} />
      </View>
      <DirectionalIcon name="chevron-forward" size={CHEVRON_SIZE} color={colors.textSecondary} />
    </Pressable>
  );
}

function AddTankButton() {
  const { t } = useTranslation();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        showComingSoon(t);
      }}
      style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
    >
      <AppText variant="bodyStrong" tone="accent">
        {t('tanks.addTank')}
      </AppText>
    </Pressable>
  );
}

export function MyTanksScreen() {
  const { t } = useTranslation();
  const tanksQuery = useTanks();
  const selectTank = useSelectTank();

  const showOnHome = (tank: Tank) => {
    selectTank(tank.id);
    router.navigate('/');
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={
        <ScreenHeader
          title={t('tanks.title')}
          showBackButton
          endAction={
            <IconButton
              icon="add"
              accessibilityLabel={t('tanks.addTank')}
              onPress={() => {
                showComingSoon(t);
              }}
            />
          }
        />
      }
    >
      <OfflineBanner dataUpdatedAt={tanksQuery.dataUpdatedAt} />
      <QueryContent
        query={tanksQuery}
        isEmpty={(tanks) => tanks.length === 0}
        empty={
          <MessageState
            icon="water-outline"
            title={t('tanks.emptyTitle')}
            message={t('tanks.emptyMessage')}
          />
        }
      >
        {(tanks) =>
          tanks.map((tank) => (
            <TankRow
              key={tank.id}
              tank={tank}
              onPress={() => {
                showOnHome(tank);
              }}
            />
          ))
        }
      </QueryContent>
      <AddTankButton />
    </Screen>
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
  pressed: { backgroundColor: colors.surfacePressed },
  rowText: { flex: 1, gap: spacing.xs },
  levelLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusDot: { width: STATUS_DOT_SIZE, height: STATUS_DOT_SIZE, borderRadius: radii.pill },
  addButton: {
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
});
