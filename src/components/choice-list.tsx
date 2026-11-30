/**
 * A list of options where exactly one is chosen, shown as rows with a radio
 * circle at the start edge (the group a tank belongs to, for example).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface ChoiceListProps<Value extends string> {
  options: readonly { value: Value; label: string }[];
  selectedValue: Value | null;
  onChange: (value: Value) => void;
}

const RADIO_SIZE = 22;

export function ChoiceList<Value extends string>({
  options,
  selectedValue,
  onChange,
}: ChoiceListProps<Value>) {
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {options.map((option) => {
        const isSelected = option.value === selectedValue;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => {
              onChange(option.value);
            }}
            style={({ pressed }) => [
              styles.row,
              isSelected && styles.selectedRow,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={isSelected ? 'radio-button-on' : 'radio-button-off'}
              size={RADIO_SIZE}
              color={isSelected ? colors.accent : colors.textSecondary}
            />
            <AppText variant="bodyStrong" style={styles.label}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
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
  selectedRow: { borderColor: colors.accent },
  pressed: { backgroundColor: colors.surfacePressed },
  label: { flex: 1 },
});
