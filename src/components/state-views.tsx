/**
 * The non-content states every screen needs (CLAUDE.md §7): loading, empty,
 * error, and offline before anything was loaded.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { PrimaryButton } from './primary-button';

const STATE_ICON_SIZE = 48;
/** Keeps state messages near the middle of the screen, in dp. */
const STATE_TOP_SPACE = 64;

export function LoadingState() {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <ActivityIndicator
        accessibilityLabel={t('common.loading')}
        color={colors.accent}
        size="large"
      />
    </View>
  );
}

interface MessageStateProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
}

/** An icon, a title, a short explanation and an optional button. */
export function MessageState({ icon, title, message, action }: MessageStateProps) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={STATE_ICON_SIZE} color={colors.textSecondary} />
      <AppText variant="heading" style={styles.centred}>
        {title}
      </AppText>
      <AppText tone="secondary" style={styles.centred}>
        {message}
      </AppText>
      {action ? <PrimaryButton label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <MessageState
      icon="cloud-offline-outline"
      title={t('states.errorTitle')}
      message={t('states.errorMessage')}
      action={{ label: t('common.retry'), onPress: onRetry }}
    />
  );
}

export function OfflineNoDataState() {
  const { t } = useTranslation();
  return (
    <MessageState
      icon="wifi-outline"
      title={t('states.errorTitle')}
      message={t('states.offlineNoData')}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: STATE_TOP_SPACE,
    paddingHorizontal: spacing.lg,
  },
  centred: { textAlign: 'center' },
});
