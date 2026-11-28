/**
 * My Tanks, opened from Home and Settings. Milestone 1: each tank's name,
 * level and status from the mock API, to prove the data layer end to end.
 * Milestone 2 builds the design (tank images, progress bars, add button)
 * and the loading, empty, error and offline states.
 */
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { Tank } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { useTanks } from './tank-queries';

function TankLevelSummary({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  if (tank.level.kind === 'awaitingFirstReading') {
    return <AppText tone="secondary">{t('tanks.awaitingFirstReading')}</AppText>;
  }
  return (
    <AppText tone="secondary">
      {t('tanks.levelPercent', { percent: tank.level.percent })} ·{' '}
      {t(`tanks.status.${tank.level.status}`)}
    </AppText>
  );
}

export function MyTanksScreen() {
  const { t } = useTranslation();
  const { data: tanks } = useTanks();

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('tanks.title')} showBackButton />}
    >
      {tanks?.map((tank) => (
        <View key={tank.id} style={styles.card}>
          <AppText variant="bodyStrong">{tank.name}</AppText>
          <TankLevelSummary tank={tank} />
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
});
