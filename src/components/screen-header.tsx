/**
 * The header row at the top of a screen: an optional back button at the start
 * edge, a centred title, and an optional action at the end edge. In Arabic the
 * start edge is on the right, so the back button moves and its arrow flips.
 */
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { DirectionalIcon } from './directional-icon';

interface ScreenHeaderProps {
  title: string;
  showBackButton?: boolean;
  /** A button shown at the end edge, such as "add" or "delete". */
  endAction?: ReactNode;
}

/** Square area kept for the side buttons so the title stays centred, in dp. */
const SIDE_SLOT_SIZE = 44;
const BACK_ICON_SIZE = 26;

export function ScreenHeader({ title, showBackButton = false, endAction }: ScreenHeaderProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      <View style={styles.sideSlot}>
        {showBackButton ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            hitSlop={spacing.sm}
            onPress={() => {
              router.back();
            }}
          >
            <DirectionalIcon name="chevron-back" size={BACK_ICON_SIZE} color={colors.textPrimary} />
          </Pressable>
        ) : null}
      </View>
      <AppText variant="heading" accessibilityRole="header" style={styles.title} numberOfLines={1}>
        {title}
      </AppText>
      <View style={styles.sideSlot}>{endAction}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenHorizontal - spacing.sm,
    paddingVertical: spacing.sm,
  },
  sideSlot: {
    width: SIDE_SLOT_SIZE,
    height: SIDE_SLOT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, textAlign: 'center' },
});
