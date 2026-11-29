/**
 * Home tab: greeting, the selected tank's level, time left and volume, its
 * status, and the latest alerts. Pops up the low-water alert when a new one
 * arrives. Loading, empty (no tanks), error and offline states come from
 * QueryContent and OfflineBanner.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';
import { OfflineBanner } from '@/components/offline-banner';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { MessageState } from '@/components/state-views';
import { useCurrentUser } from '@/features/account/account-queries';
import { useUnreadNotificationCount } from '@/features/alerts/notification-queries';
import { useLowWaterAlertPopup } from '@/features/alerts/use-open-notification';
import { LanguageToggle } from '@/features/settings/components/language-toggle';
import { useSelectedTank } from '@/features/tanks/selected-tank';
import { colors, spacing } from '@/theme';

import { LatestUpdates } from './components/latest-updates';
import { TankOverview } from './components/tank-overview';

const TANK_NAME_ICON_SIZE = 18;

function HomeHeader() {
  const { t } = useTranslation();
  const unreadCount = useUnreadNotificationCount().data ?? 0;
  return (
    <View style={styles.header}>
      <LanguageToggle />
      <IconButton
        icon="notifications-outline"
        accessibilityLabel={t('home.notificationsButton', { count: unreadCount })}
        badgeCount={unreadCount}
        onPress={() => {
          router.navigate('/notifications');
        }}
      />
    </View>
  );
}

function NoTanks() {
  const { t } = useTranslation();
  return (
    <MessageState
      icon="water-outline"
      title={t('home.noTanksTitle')}
      message={t('home.noTanksMessage')}
      action={{
        label: t('home.openMyTanks'),
        onPress: () => {
          router.push('/tanks');
        },
      }}
    />
  );
}

export function HomeScreen() {
  const { t } = useTranslation();
  const { tanksQuery, tank } = useSelectedTank();
  const displayName = useCurrentUser().data?.displayName;
  useLowWaterAlertPopup();

  return (
    <Screen header={<HomeHeader />}>
      <OfflineBanner dataUpdatedAt={tanksQuery.dataUpdatedAt} />
      {displayName !== undefined ? (
        <AppText variant="title" accessibilityRole="header">
          {t('home.greeting', { name: displayName })}
        </AppText>
      ) : null}
      {tank ? (
        <View style={styles.tankName}>
          <Ionicons name="home" size={TANK_NAME_ICON_SIZE} color={colors.textSecondary} />
          <AppText tone="secondary">{tank.name}</AppText>
        </View>
      ) : null}
      <QueryContent query={tanksQuery} isEmpty={(tanks) => tanks.length === 0} empty={<NoTanks />}>
        {() => (tank ? <TankOverview tank={tank} /> : null)}
      </QueryContent>
      <LatestUpdates />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenHorizontal,
    paddingVertical: spacing.sm,
  },
  tankName: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
