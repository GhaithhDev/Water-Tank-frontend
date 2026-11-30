/**
 * Settings tab: app language, notification settings, tank sharing, device
 * status, help and support, and My Tanks. Notification settings, sharing and
 * help are milestone 3, so they say "coming soon" for now.
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { showComingSoon } from '@/components/coming-soon';
import { ListRow } from '@/components/list-row';
import { Pill } from '@/components/pill';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { useTanks } from '@/features/tanks/tank-queries';
import { colors } from '@/theme';

import { useLanguageSwitch } from './use-language-switch';

/** "Connected" when every sensor is online, otherwise how many are offline. */
function DeviceStatusPill() {
  const { t } = useTranslation();
  const tanks = useTanks().data;
  if (tanks === undefined || tanks.length === 0) {
    return null;
  }
  const offlineCount = tanks.filter((tank) => !tank.device.isOnline).length;
  return offlineCount === 0 ? (
    <Pill
      label={t('settings.deviceConnected')}
      color={colors.statusGood}
      backgroundColor={colors.statusGoodSoft}
    />
  ) : (
    <Pill
      label={t('settings.devicesOffline', { count: offlineCount })}
      color={colors.statusLow}
      backgroundColor={colors.statusLowSoft}
    />
  );
}

export function SettingsScreen() {
  const { t } = useTranslation();
  const { currentLanguage, nextLanguage, isSwitching, switchLanguage } = useLanguageSwitch();
  const comingSoon = () => {
    showComingSoon(t);
  };

  return (
    <Screen header={<ScreenHeader title={t('settings.title')} />}>
      <ListRow
        icon="globe-outline"
        title={t('settings.language')}
        accessibilityHint={t('languages.switchTo', { language: t(`languages.${nextLanguage}`) })}
        onPress={isSwitching ? () => undefined : switchLanguage}
        endContent={
          <AppText variant="label" tone="accent">
            {t(`languages.${currentLanguage}`)}
          </AppText>
        }
      />
      <ListRow
        icon="notifications-outline"
        title={t('settings.notifications')}
        onPress={comingSoon}
      />
      <ListRow icon="people-outline" title={t('settings.tankSharing')} onPress={comingSoon} />
      <ListRow
        icon="wifi-outline"
        title={t('settings.deviceStatus')}
        endContent={<DeviceStatusPill />}
        onPress={() => {
          router.push('/tanks');
        }}
      />
      <ListRow
        icon="water-outline"
        title={t('settings.myTanks')}
        onPress={() => {
          router.push('/tanks');
        }}
      />
      <ListRow icon="help-circle-outline" title={t('settings.helpSupport')} onPress={comingSoon} />
    </Screen>
  );
}
