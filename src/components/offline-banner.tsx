/**
 * A strip shown at the top of a screen while the phone is offline, saying how
 * old the data on screen is ("Showing data from 20 minutes ago").
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useAppLanguage } from '@/i18n/use-app-language';
import { formatTimeAgo } from '@/lib/format/format-date';
import { useIsOffline } from '@/lib/use-is-offline';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface OfflineBannerProps {
  /** When the data on screen was fetched, in ms since 1970; 0 when never. */
  dataUpdatedAt: number;
}

const ICON_SIZE = 18;

export function OfflineBanner({ dataUpdatedAt }: OfflineBannerProps) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const isOffline = useIsOffline();

  // Without data the screen shows the full offline state instead.
  if (!isOffline || dataUpdatedAt === 0) {
    return null;
  }
  const timeAgo = formatTimeAgo(new Date(dataUpdatedAt).toISOString(), new Date(), language);

  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <Ionicons name="cloud-offline-outline" size={ICON_SIZE} color={colors.statusMedium} />
      <AppText variant="label" style={styles.text}>
        {t('states.offlineWithData', { timeAgo })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.statusMediumSoft,
  },
  text: { flex: 1 },
});
