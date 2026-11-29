/** A small rounded label: "New", "Connected", a tank status, a count. */
import { StyleSheet, View } from 'react-native';

import { radii, spacing } from '@/theme';

import { AppText } from './app-text';

interface PillProps {
  label: string;
  /** Text colour; the background is a softened version supplied by the caller. */
  color: string;
  backgroundColor: string;
}

export function Pill({ label, color, backgroundColor }: PillProps) {
  return (
    <View style={[styles.pill, { backgroundColor }]}>
      <AppText variant="caption" style={{ color }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
  },
});
