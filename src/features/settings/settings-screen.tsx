/**
 * Settings tab: who is signed in, app language, notification settings and
 * the battery-saver guide, tank sharing, device status, My Tanks, help and
 * support, and log out. Help and support is not built yet and says "coming
 * soon".
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { showComingSoon } from '@/components/coming-soon';
import { ListRow } from '@/components/list-row';
import { Pill } from '@/components/pill';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { useCurrentUser } from '@/features/account/account-queries';
import { useSignOut } from '@/features/auth/auth-queries';
import { useTanks } from '@/features/tanks/tank-queries';
import { colors, spacing } from '@/theme';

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

function AccountCard() {
  const user = useCurrentUser().data;
  if (user === undefined) {
    return null;
  }
  return (
    <Card style={styles.account}>
      <AppText variant="heading">{user.displayName}</AppText>
      <AppText tone="secondary">{user.email}</AppText>
    </Card>
  );
}

function useConfirmSignOut(): () => void {
  const { t } = useTranslation();
  const signOut = useSignOut();
  return () => {
    Alert.alert(t('settings.signOutConfirmTitle'), t('settings.signOutConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.signOut'),
        style: 'destructive',
        onPress: () => {
          signOut.mutate();
        },
      },
    ]);
  };
}

export function SettingsScreen() {
  const { t } = useTranslation();
  const { currentLanguage, nextLanguage, isSwitching, switchLanguage } = useLanguageSwitch();
  const confirmSignOut = useConfirmSignOut();
  const openMyTanks = () => {
    router.push('/tanks');
  };

  return (
    <Screen header={<ScreenHeader title={t('settings.title')} />}>
      <AccountCard />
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
        onPress={() => {
          router.push('/notification-settings');
        }}
      />
      <ListRow
        icon="people-outline"
        title={t('settings.tankSharing')}
        onPress={() => {
          router.push('/tank-sharing');
        }}
      />
      <ListRow
        icon="wifi-outline"
        title={t('settings.deviceStatus')}
        endContent={<DeviceStatusPill />}
        onPress={openMyTanks}
      />
      <ListRow icon="water-outline" title={t('settings.myTanks')} onPress={openMyTanks} />
      <ListRow
        icon="battery-charging-outline"
        title={t('batteryGuide.title')}
        onPress={() => {
          router.push('/battery-guide');
        }}
      />
      <ListRow
        icon="help-circle-outline"
        title={t('settings.helpSupport')}
        onPress={() => {
          showComingSoon(t);
        }}
      />
      <ListRow icon="log-out-outline" title={t('settings.signOut')} onPress={confirmSignOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  account: { gap: spacing.xxs },
});
