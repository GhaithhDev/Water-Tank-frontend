/**
 * Statistics tab: the selected tank's level over 24 hours, a week or a month,
 * and its group's daily use, fills this month and expected next water
 * arrival. Values the API can't estimate yet (null) are hidden, never invented.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { GroupId, StatsRange, Tank } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { OfflineBanner } from '@/components/offline-banner';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { StatCard } from '@/components/stat-card';
import { MessageState } from '@/components/state-views';
import { useSelectedTank } from '@/features/tanks/selected-tank';
import { useTankLevelHistory } from '@/features/tanks/tank-queries';
import { useAppLanguage } from '@/i18n/use-app-language';
import { formatWeekday } from '@/lib/format/format-date';
import { formatPercent, formatWholeNumber } from '@/lib/format/format-number';
import { spacing } from '@/theme';

import { LevelChart } from './components/level-chart';
import { useGroupStats } from './stats-queries';

const STATS_RANGES: readonly StatsRange[] = ['24h', 'week', 'month'];
/** A line needs at least two points. */
const MIN_POINTS_FOR_CHART = 2;

function LevelHistory({ tank, range }: { tank: Tank; range: StatsRange }) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const historyQuery = useTankLevelHistory(tank.id, range);
  const currentPercent = tank.level.kind === 'measured' ? tank.level.percent : 0;

  return (
    <Card>
      <QueryContent
        query={historyQuery}
        isEmpty={(history) => history.points.length < MIN_POINTS_FOR_CHART}
        empty={<AppText tone="secondary">{t('stats.noHistory')}</AppText>}
      >
        {(history) => (
          <LevelChart
            points={history.points}
            range={range}
            language={language}
            accessibilityLabel={t('stats.chartA11y', {
              tankName: tank.name,
              range: t(`stats.ranges.${range}`),
              percent: formatPercent(currentPercent),
            })}
          />
        )}
      </QueryContent>
    </Card>
  );
}

function GroupStatsCards({ groupId }: { groupId: GroupId }) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const statsQuery = useGroupStats(groupId);

  return (
    <QueryContent query={statsQuery}>
      {(stats) => (
        <View style={styles.cards}>
          <View style={styles.cardRow}>
            {stats.averageDailyConsumptionLitres !== null ? (
              <StatCard
                icon="water-outline"
                title={t('stats.averageUseTitle')}
                value={t('stats.averageUseValue', {
                  litres: formatWholeNumber(stats.averageDailyConsumptionLitres),
                })}
              />
            ) : null}
            <StatCard
              icon="refresh-outline"
              title={t('stats.fillsTitle')}
              value={t('stats.fillsValue', { count: stats.fillsThisMonth })}
            />
          </View>
          {stats.nextWaterArrivalExpectedAt !== null ? (
            <StatCard
              icon="calendar-outline"
              title={t('stats.nextArrivalTitle')}
              value={t('stats.nextArrivalValue', {
                day: formatWeekday(stats.nextWaterArrivalExpectedAt, language),
              })}
            />
          ) : null}
        </View>
      )}
    </QueryContent>
  );
}

export function StatsScreen() {
  const { t } = useTranslation();
  const [range, setRange] = useState<StatsRange>('24h');
  const { tanksQuery, tank } = useSelectedTank();

  return (
    <Screen header={<ScreenHeader title={t('stats.title')} />}>
      <OfflineBanner dataUpdatedAt={tanksQuery.dataUpdatedAt} />
      <QueryContent
        query={tanksQuery}
        isEmpty={(tanks) => tanks.length === 0}
        empty={
          <MessageState
            icon="stats-chart-outline"
            title={t('home.noTanksTitle')}
            message={t('home.noTanksMessage')}
            action={{
              label: t('home.openMyTanks'),
              onPress: () => {
                router.push('/tanks');
              },
            }}
          />
        }
      >
        {() =>
          tank ? (
            <>
              <AppText tone="secondary">{tank.name}</AppText>
              <SegmentedControl
                options={STATS_RANGES.map((value) => ({
                  value,
                  label: t(`stats.ranges.${value}`),
                }))}
                selectedValue={range}
                onChange={setRange}
              />
              <LevelHistory tank={tank} range={range} />
              <GroupStatsCards groupId={tank.groupId} />
            </>
          ) : null
        }
      </QueryContent>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cards: { gap: spacing.md },
  cardRow: { flexDirection: 'row', gap: spacing.md },
});
