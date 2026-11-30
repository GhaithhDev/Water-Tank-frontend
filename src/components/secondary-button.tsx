/**
 * A full-width outlined button for second choices ("Add new tank", "New
 * group", "Enter the code instead") and, in red, for removing things.
 */
import { Pressable, StyleSheet } from 'react-native';

import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

type SecondaryButtonTone = 'accent' | 'danger';

interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  tone?: SecondaryButtonTone;
  disabled?: boolean;
  accessibilityHint?: string;
}

const TONE_COLORS: Record<SecondaryButtonTone, { color: string; softColor: string }> = {
  accent: { color: colors.accent, softColor: colors.accentSoft },
  danger: { color: colors.statusLow, softColor: colors.statusLowSoft },
};

/** Minimum touch height in dp, as for the primary button. */
const MIN_BUTTON_HEIGHT = 52;
const DISABLED_OPACITY = 0.5;

export function SecondaryButton({
  label,
  onPress,
  tone = 'accent',
  disabled = false,
  accessibilityHint,
}: SecondaryButtonProps) {
  const { color, softColor } = TONE_COLORS[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: color },
        pressed && { backgroundColor: softColor },
        disabled && styles.disabled,
      ]}
    >
      <AppText variant="bodyStrong" style={{ color }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_BUTTON_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
  },
  disabled: { opacity: DISABLED_OPACITY },
});
