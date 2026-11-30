/**
 * The main call-to-action button: a full-width blue pill ("Next", "Got it").
 * While `isBusy`, it shows a spinner and can't be pressed again, so a form
 * isn't sent twice.
 */
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  isBusy?: boolean;
}

/** Minimum touch height in dp; 48 is the Android accessibility guideline. */
const MIN_BUTTON_HEIGHT = 52;
/** Fades a disabled button so it reads as unavailable. */
const DISABLED_OPACITY = 0.5;

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  isBusy = false,
}: PrimaryButtonProps) {
  const isDisabled = disabled || isBusy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: isBusy }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {isBusy ? (
        <ActivityIndicator color={colors.textPrimary} />
      ) : (
        <AppText variant="bodyStrong">{label}</AppText>
      )}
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
