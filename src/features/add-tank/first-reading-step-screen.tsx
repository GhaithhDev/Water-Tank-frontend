/**
 * Add tank, step 5: wait for the sensor's first reading. The tank is checked
 * every few seconds; once a reading arrives the level is shown and the user
 * can open the tank. If nothing arrives after a few minutes, tips explain
 * what usually went wrong. The user can leave at any time: the tank stays,
 * showing "Waiting for the first reading" until the sensor reports.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { Tank, TankId } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { PrimaryButton } from '@/components/primary-button';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextButton } from '@/components/text-button';
import { TankLevelCard } from '@/features/tanks/components/tank-level-card';
import { useTankUntilFirstReading } from '@/features/tanks/tank-queries';
import { colors, spacing } from '@/theme';

import { useAddTankDraft } from './add-tank-draft';
import { StepIntro } from './components/step-intro';

/**
 * When to show troubleshooting tips, in ms. A sensor normally reports within
 * a minute of joining Wi-Fi, so three minutes means something is wrong.
 */
const TROUBLESHOOTING_AFTER_MS = 3 * 60_000;
const TROUBLESHOOTING_TIPS = ['range', 'password', 'batteries', 'retry'] as const;

function useHasWaitedLong(): boolean {
  const [hasWaitedLong, setHasWaitedLong] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setHasWaitedLong(true);
    }, TROUBLESHOOTING_AFTER_MS);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  return hasWaitedLong;
}

function Waiting() {
  const { t } = useTranslation();
  const hasWaitedLong = useHasWaitedLong();
  return (
    <>
      <View style={styles.waiting}>
        <ActivityIndicator color={colors.accent} size="large" />
        <AppText tone="secondary" style={styles.centred}>
          {t('addTank.firstReading.waiting')}
        </AppText>
      </View>
      {hasWaitedLong ? (
        <Card style={styles.tips}>
          <AppText variant="bodyStrong">{t('addTank.firstReading.tipsTitle')}</AppText>
          {TROUBLESHOOTING_TIPS.map((tip) => (
            <AppText key={tip} tone="secondary">
              {`• ${t(`addTank.firstReading.tips.${tip}`)}`}
            </AppText>
          ))}
        </Card>
      ) : null}
    </>
  );
}

function FirstReadingStatus({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  if (tank.level.kind === 'awaitingFirstReading') {
    return <Waiting />;
  }
  return (
    <>
      <AppText variant="heading" accessibilityRole="alert">
        {t('addTank.firstReading.arrived')}
      </AppText>
      <TankLevelCard tank={tank} />
      <PrimaryButton
        label={t('addTank.firstReading.openTank')}
        onPress={() => {
          router.dismissTo('/tanks');
          router.push({ pathname: '/tank-details/[tankId]', params: { tankId: tank.id } });
        }}
      />
    </>
  );
}

function FirstReading({ tankId }: { tankId: TankId }) {
  const tankQuery = useTankUntilFirstReading(tankId);
  return (
    <QueryContent query={tankQuery}>{(tank) => <FirstReadingStatus tank={tank} />}</QueryContent>
  );
}

export function FirstReadingStepScreen() {
  const { t } = useTranslation();
  const { createdTankId } = useAddTankDraft().draft;

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('addTank.title')} showBackButton />}
    >
      <StepIntro
        step={5}
        title={t('addTank.firstReading.title')}
        description={t('addTank.firstReading.description')}
      />
      {createdTankId === null ? (
        <AppText tone="secondary">{t('addTank.firstReading.noTank')}</AppText>
      ) : (
        <FirstReading tankId={createdTankId} />
      )}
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
  waiting: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  centred: { textAlign: 'center' },
  tips: { gap: spacing.sm },
});
