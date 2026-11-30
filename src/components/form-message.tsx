/**
 * A message box at the bottom of a form: red for a failure ("Wrong email or
 * password"), blue for information ("We sent a code to…"). Screen readers
 * announce it when it appears.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

type FormMessageTone = 'error' | 'info';

interface FormMessageProps {
  message: string;
  tone?: FormMessageTone;
}

const TONES = {
  error: { icon: 'alert-circle', color: colors.statusLow, softColor: colors.statusLowSoft },
  info: { icon: 'information-circle', color: colors.accent, softColor: colors.accentSoft },
} as const;

const ICON_SIZE = 20;

export function FormMessage({ message, tone = 'error' }: FormMessageProps) {
  const { icon, color, softColor } = TONES[tone];
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.box, { backgroundColor: softColor, borderColor: color }]}
    >
      <Ionicons name={icon} size={ICON_SIZE} color={color} />
      <AppText variant="label" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: BORDER_WIDTH_HAIRLINE,
  },
  text: { flex: 1 },
});
