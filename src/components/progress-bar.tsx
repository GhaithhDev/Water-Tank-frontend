/**
 * A horizontal level bar. It fills from the start edge, so from the right in
 * Arabic, because the row direction follows the layout direction.
 */
import { StyleSheet, View } from 'react-native';

import { colors, radii } from '@/theme';

interface ProgressBarProps {
  /** 0–100. */
  percent: number;
  color: string;
}

/** Bar thickness in dp, as in the My Tanks design. */
const BAR_HEIGHT = 6;

export function ProgressBar({ percent, color }: ProgressBarProps) {
  const clampedPercent = Math.min(100, Math.max(0, percent));
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${clampedPercent}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    height: BAR_HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePressed,
    overflow: 'hidden',
  },
  fill: { borderRadius: radii.pill },
});
