/**
 * Notification settings, from Settings: one switch per alert category, the
 * same categories as the Android notification channels, so muting one keeps
 * the others. Alerts still appear in the in-app list when muted. Links to
 * the guide for phones whose battery saver delays alerts.
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import type { AlertCategory } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { ListRow } from '@/components/list-row';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SwitchRow } from '@/components/switch-row';
import { describeApiError } from '@/lib/api-error';

import {
  useNotificationPreferences,
  useSetNotificationPreference,
} from './notification-preference-queries';

/** In the order the screen lists them: the most important alert first. */
const ALERT_CATEGORIES: readonly AlertCategory[] = [
  'waterArriving',
  'tankFullOrStopped',
  'lowWater',
  'lowBattery',
  'deviceOffline',
];

export function NotificationSettingsScreen() {
  const { t } = useTranslation();
  const preferencesQuery = useNotificationPreferences();
  const setPreference = useSetNotificationPreference();

  const toggle = (category: AlertCategory, isEnabled: boolean) => {
    setPreference.mutate(
      { category, isEnabled },
      {
        onError: (error) => {
          Alert.alert(t('notificationSettings.saveFailedTitle'), describeApiError(t, error));
        },
      },
    );
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('notificationSettings.title')} showBackButton />}
    >
      <AppText tone="secondary">{t('notificationSettings.description')}</AppText>
      <QueryContent query={preferencesQuery}>
        {(preferences) =>
          ALERT_CATEGORIES.map((category) => (
            <SwitchRow
              key={category}
              title={t(`notificationSettings.categories.${category}.title`)}
              description={t(`notificationSettings.categories.${category}.description`)}
              value={preferences[category]}
              onValueChange={(isEnabled) => {
                toggle(category, isEnabled);
              }}
            />
          ))
        }
      </QueryContent>
      <AppText variant="caption" tone="muted">
        {t('notificationSettings.inAppNote')}
      </AppText>
      <ListRow
        icon="battery-charging-outline"
        title={t('batteryGuide.title')}
        onPress={() => {
          router.push('/battery-guide');
        }}
      />
    </Screen>
  );
}
