/**
 * Settings tab. Milestone 1: switch the app language and open My Tanks.
 * Milestone 2 adds the rest of the design (notifications, sharing, device
 * status, help).
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';

import { useLanguageSwitch } from './use-language-switch';

export function SettingsScreen() {
  const { t } = useTranslation();
  const { currentLanguage, nextLanguage, isSwitching, switchLanguage } = useLanguageSwitch();

  return (
    <Screen header={<ScreenHeader title={t('settings.title')} />}>
      <ListRow
        icon="globe-outline"
        title={t('settings.language')}
        accessibilityHint={t('languages.switchTo', { language: t(`languages.${nextLanguage}`) })}
        onPress={isSwitching ? () => undefined : switchLanguage}
        endContent={
          <AppText variant="label" tone="accent">
            {t(`languages.${currentLanguage}`)}
          </AppText>
        }
      />
      <ListRow
        icon="water-outline"
        title={t('settings.myTanks')}
        onPress={() => {
          router.push('/tanks');
        }}
      />
    </Screen>
  );
}
