/**
 * Notifications tab. Milestone 1: the tab and its title (its unread badge is
 * on the tab bar). Milestone 2 adds the alerts list.
 */
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';

export function NotificationsScreen() {
  const { t } = useTranslation();
  return <Screen header={<ScreenHeader title={t('notifications.title')} />}>{null}</Screen>;
}
