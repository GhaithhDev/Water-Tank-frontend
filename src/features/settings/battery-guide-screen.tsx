/**
 * How to stop a phone's battery saver from delaying alerts, per phone brand
 * (Xiaomi, Huawei, Oppo and similar are the strictest; CLAUDE.md §7). Menu
 * names change between models and Android versions, so the steps describe
 * what to look for, a button opens this app's settings, and a link leads to
 * dontkillmyapp.com for models not covered here.
 */
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextButton } from '@/components/text-button';
import { spacing } from '@/theme';

/** Community-kept guide to every brand's background restrictions. */
const DONT_KILL_MY_APP_URL = 'https://dontkillmyapp.com';

/** The strictest battery savers first, then Samsung and every other phone. */
const PHONE_BRANDS = ['xiaomi', 'huawei', 'oppo', 'samsung', 'other'] as const;

function BrandGuide({ brand }: { brand: (typeof PHONE_BRANDS)[number] }) {
  const { t } = useTranslation();
  const steps: readonly string[] = t(`batteryGuide.brands.${brand}.steps`, { returnObjects: true });
  return (
    <Card style={styles.card}>
      <AppText variant="heading" accessibilityRole="header">
        {t(`batteryGuide.brands.${brand}.name`)}
      </AppText>
      {steps.map((step, index) => (
        <AppText key={step} tone="secondary">
          {`${index + 1}. ${step}`}
        </AppText>
      ))}
    </Card>
  );
}

export function BatteryGuideScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('batteryGuide.title')} showBackButton />}
    >
      <AppText tone="secondary">{t('batteryGuide.description')}</AppText>
      <PrimaryButton
        label={t('batteryGuide.openAppSettings')}
        onPress={() => void Linking.openSettings()}
      />
      {PHONE_BRANDS.map((brand) => (
        <BrandGuide key={brand} brand={brand} />
      ))}
      <AppText variant="caption" tone="muted">
        {t('batteryGuide.menuNamesVary')}
      </AppText>
      <TextButton
        label={t('batteryGuide.moreModels')}
        isCentred
        onPress={() => void Linking.openURL(DONT_KILL_MY_APP_URL)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
});
