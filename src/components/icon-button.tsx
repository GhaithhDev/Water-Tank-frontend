/**
 * A round icon button for screen headers (bell, delete, add, settings), with
 * an optional red count badge such as the unread notifications count.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface IconButtonProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  accessibilityLabel: string;
  onPress: () => void;
  badgeCount?: number;
  disabled?: boolean;
}

const BUTTON_SIZE = 44;
const ICON_SIZE = 22;
/** Above this, the badge shows "9+" so it stays a small circle. */
const MAX_BADGE_COUNT = 9;
const BADGE_SIZE = 18;
const DISABLED_OPACITY = 0.4;

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  badgeCount = 0,
  disabled = false,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={spacing.xs}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={ICON_SIZE} color={colors.textPrimary} />
      {badgeCount > 0 ? (
        <View style={styles.badge}>
          <AppText variant="caption" style={styles.badgeText}>
            {badgeCount > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : String(badgeCount)}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfacePressed },
  disabled: { opacity: DISABLED_OPACITY },
  badge: {
    position: 'absolute',
    top: -spacing.xxs,
    end: -spacing.xxs,
    minWidth: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.badge,
  },
  badgeText: { lineHeight: BADGE_SIZE, textAlign: 'center' },
});
