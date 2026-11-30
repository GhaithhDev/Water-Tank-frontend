/**
 * Three cards to choose the tank's shape: upright cylinder (the usual
 * rooftop tank), lying cylinder, or box (concrete or steel ground tanks).
 */
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { TankShapeKind } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { TANK_SHAPE_KINDS } from '../tank-shape-form';
import { TankShapeIcon } from './tank-shape-icon';

interface ShapePickerProps {
  selectedKind: TankShapeKind;
  onChange: (kind: TankShapeKind) => void;
}

const SHAPE_ICON_SIZE = 56;

export function ShapePicker({ selectedKind, onChange }: ShapePickerProps) {
  const { t } = useTranslation();
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {TANK_SHAPE_KINDS.map((kind) => {
        const isSelected = kind === selectedKind;
        return (
          <Pressable
            key={kind}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => {
              onChange(kind);
            }}
            style={({ pressed }) => [
              styles.card,
              isSelected && styles.selectedCard,
              pressed && styles.pressed,
            ]}
          >
            <TankShapeIcon
              kind={kind}
              size={SHAPE_ICON_SIZE}
              color={isSelected ? colors.accent : colors.textSecondary}
            />
            <AppText
              variant="label"
              tone={isSelected ? 'primary' : 'secondary'}
              style={styles.label}
            >
              {t(`tankForm.shapes.${kind}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  card: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  selectedCard: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  pressed: { backgroundColor: colors.surfacePressed },
  label: { textAlign: 'center' },
});
