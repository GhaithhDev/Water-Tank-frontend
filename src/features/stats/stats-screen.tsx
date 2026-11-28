/**
 * Statistics tab. Milestone 1: the tab and its title. Milestone 2 adds the
 * level chart, consumption, fills and expected next water arrival.
 */
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';

export function StatsScreen() {
  const { t } = useTranslation();
  return <Screen header={<ScreenHeader title={t('stats.title')} />}>{null}</Screen>;
}
