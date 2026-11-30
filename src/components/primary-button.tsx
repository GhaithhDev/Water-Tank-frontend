/** The main call-to-action button: a full-width blue pill ("Next", "Got it"). */
import { Pressable, StyleSheet } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** Minimum touch height in dp; 48 is the Android accessibility guideline. */
const MIN_BUTTON_HEIGHT = 52;
/** Fades a disabled button so it reads as unavailable. */
const DISABLED_OPACITY = 0.5;

export function PrimaryButton({ label, onPress, disabled = false }: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText variant="bodyStrong">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_BUTTON_HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  pressed: { backgroundColor: colors.accentStrong },
  disabled: { opacity: DISABLED_OPACITY },
});
