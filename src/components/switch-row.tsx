/**
 * A setting that is on or off: a title, a line of explanation, and a switch
 * at the end edge. The whole row is one control for screen readers.
 */
import { StyleSheet, Switch, View } from 'react-native';

import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface SwitchRowProps {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function SwitchRow({
  title,
  description,
  value,
  onValueChange,
  disabled = false,
}: SwitchRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="label" tone="secondary">
          {description}
        </AppText>
      </View>
      <Switch
        accessibilityLabel={title}
        accessibilityHint={description}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.surfacePressed, true: colors.accent }}
        thumbColor={colors.textPrimary}
        ios_backgroundColor={colors.surfacePressed}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  text: { flex: 1, gap: spacing.xxs },
});
