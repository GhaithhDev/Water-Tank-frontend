/**
 * First-run onboarding. Milestone 1: one page with the headline and a button
 * into the app; milestone 2 builds the carousel from the design. The language
 * switch is here too, so a user can pick their language before anything else.
 */
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { LanguageToggle } from '@/features/settings/components/language-toggle';
import { spacing } from '@/theme';

import { useOnboarding } from './onboarding-state';

export function OnboardingScreen() {
  const { t } = useTranslation();
  const { completeOnboarding } = useOnboarding();

  const finish = () => {
    completeOnboarding().catch((error: unknown) => {
      console.error('Saving onboarding completion failed', error);
    });
  };

  return (
    <Screen scrollable={false} edges={['top', 'bottom']}>
      <View style={styles.top}>
        <LanguageToggle />
      </View>
      <View style={styles.middle}>
        <AppText variant="title" style={styles.centred}>
          {t('onboarding.title')}
        </AppText>
        <AppText tone="secondary" style={styles.centred}>
          {t('onboarding.subtitle')}
        </AppText>
      </View>
      <PrimaryButton label={t('onboarding.getStarted')} onPress={finish} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: spacing.sm, alignItems: 'flex-end' },
  middle: { flex: 1, justifyContent: 'center', gap: spacing.md },
  centred: { textAlign: 'center' },
});
