/** A row of mutually exclusive options, like "24 hours | Week | Month". */
import { Pressable, StyleSheet, View } from 'react-native';

import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface SegmentedControlProps<Value extends string> {
  options: readonly { value: Value; label: string }[];
  selectedValue: Value;
  onChange: (value: Value) => void;
}

export function SegmentedControl<Value extends string>({
  options,
  selectedValue,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {options.map((option) => {
        const isSelected = option.value === selectedValue;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => {
              onChange(option.value);
            }}
            style={[styles.segment, isSelected && styles.selectedSegment]}
          >
            <AppText variant="label" tone={isSelected ? 'primary' : 'secondary'}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: spacing.xs,
    gap: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  selectedSegment: { backgroundColor: colors.accent },
});
