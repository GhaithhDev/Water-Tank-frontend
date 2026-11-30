/**
 * A tappable line of blue text for small actions and links between screens
 * ("Forgot password?", "Create an account", "Send the code again").
 */
import { Pressable, StyleSheet } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './app-text';

interface TextButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Centre it under a form, rather than at the start edge. */
  isCentred?: boolean;
}

const DISABLED_OPACITY = 0.5;

export function TextButton({
  label,
  onPress,
  disabled = false,
  isCentred = false,
}: TextButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={spacing.sm}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isCentred && styles.centred,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <AppText variant="label" tone="accent">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  centred: { alignSelf: 'center' },
  dimmed: { opacity: DISABLED_OPACITY },
});
