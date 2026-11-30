/**
 * A tank's level over 24 hours, a week or a month: the range switch and the
 * chart in a card. Used on the Statistics tab and on a tank's detail screen.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { StatsRange, Tank } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { QueryContent } from '@/components/query-content';
import { SegmentedControl } from '@/components/segmented-control';
import { useTankLevelHistory } from '@/features/tanks/tank-queries';
import { useAppLanguage } from '@/i18n/use-app-language';
import { formatPercent } from '@/lib/format/format-number';

import { LevelChart } from './level-chart';

const STATS_RANGES: readonly StatsRange[] = ['24h', 'week', 'month'];
/** A line needs at least two points. */
const MIN_POINTS_FOR_CHART = 2;

function LevelHistoryCard({ tank, range }: { tank: Tank; range: StatsRange }) {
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

export function LevelHistorySection({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  const [range, setRange] = useState<StatsRange>('24h');
  return (
    <>
      <SegmentedControl
        options={STATS_RANGES.map((value) => ({ value, label: t(`stats.ranges.${value}`) }))}
        selectedValue={range}
        onChange={setRange}
      />
      <LevelHistoryCard tank={tank} range={range} />
    </>
  );
}
