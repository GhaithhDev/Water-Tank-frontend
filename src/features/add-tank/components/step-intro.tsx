/**
 * The top of each add-tank step: "Step 2 of 5", what this step is for, and a
 * line of explanation.
 */
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { spacing } from '@/theme';

/** Scan, name, shape, Wi-Fi, first reading. */
export const ADD_TANK_STEP_COUNT = 5;

interface StepIntroProps {
  step: number;
  title: string;
  description: string;
}

export function StepIntro({ step, title, description }: StepIntroProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.intro}>
      <AppText variant="caption" tone="accent">
        {t('addTank.step', { current: step, total: ADD_TANK_STEP_COUNT })}
      </AppText>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      <AppText tone="secondary">{description}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
});
