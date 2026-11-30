/**
 * Home tab. Milestone 1: the language switch and the way into My Tanks.
 * Milestone 2 builds the design (greeting, tank level, cards, latest updates).
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { LanguageToggle } from '@/features/settings/components/language-toggle';

export function HomeScreen() {
  const { t } = useTranslation();

  return (
    <Screen header={<ScreenHeader title={t('home.title')} />}>
      <View style={styles.toggleRow}>
        <LanguageToggle />
      </View>
      <ListRow
        icon="water-outline"
        title={t('home.myTanks')}
        onPress={() => {
          router.push('/tanks');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Keeps the pill its natural width, at the start edge.
  toggleRow: { alignItems: 'flex-start' },
});
