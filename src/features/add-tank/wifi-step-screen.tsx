/**
 * Add tank, step 4: connect the sensor to the home Wi-Fi. The sensor opens
 * its own Wi-Fi network with a setup page; these steps walk the user through
 * it. DRAFT: the exact steps depend on the firmware's setup portal and are
 * finalised in milestone 7.
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextButton } from '@/components/text-button';
import { colors, radii, spacing } from '@/theme';

import { StepIntro } from './components/step-intro';

const WIFI_SETUP_STEPS = ['powerOn', 'joinSensorWifi', 'chooseHomeWifi', 'comeBack'] as const;
/** Size of the numbered circle before each step, in dp. */
const STEP_NUMBER_SIZE = 28;

export function WifiStepScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('addTank.title')} showBackButton />}
    >
      <StepIntro
        step={4}
        title={t('addTank.wifi.title')}
        description={t('addTank.wifi.description')}
      />
      <Card style={styles.steps}>
        {WIFI_SETUP_STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={styles.stepNumber}>
              <AppText variant="label">{String(index + 1)}</AppText>
            </View>
            <AppText style={styles.stepText}>{t(`addTank.wifi.steps.${step}`)}</AppText>
          </View>
        ))}
      </Card>
      <AppText variant="caption" tone="muted">
        {t('addTank.wifi.homeWifiNote')}
      </AppText>
      <PrimaryButton
        label={t('addTank.wifi.done')}
        onPress={() => {
          router.push('/add-tank/first-reading');
        }}
      />
      <TextButton
        label={t('addTank.finishLater')}
        isCentred
        onPress={() => {
          router.dismissTo('/tanks');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  steps: { gap: spacing.lg },
  step: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  stepNumber: {
    width: STEP_NUMBER_SIZE,
    height: STEP_NUMBER_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  stepText: { flex: 1 },
});
