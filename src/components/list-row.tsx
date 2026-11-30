/**
 * A tappable row in a glass card, as in the Settings list: an icon at the
 * start, a title, optional content at the end, and a chevron that points
 * forward in reading order.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';
import { DirectionalIcon } from './directional-icon';

interface ListRowProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  onPress: () => void;
  /** Shown before the chevron, e.g. the current language. */
  endContent?: ReactNode;
  accessibilityHint?: string;
}

const ICON_SIZE = 24;
const CHEVRON_SIZE = 20;

export function ListRow({ icon, title, onPress, endContent, accessibilityHint }: ListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={ICON_SIZE} color={colors.textPrimary} />
      <AppText variant="bodyStrong" style={styles.title}>
        {title}
      </AppText>
      {endContent ? <View>{endContent}</View> : null}
      <DirectionalIcon name="chevron-forward" size={CHEVRON_SIZE} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfacePressed },
  title: { flex: 1 },
});
