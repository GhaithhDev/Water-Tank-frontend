/**
 * Picks which tank Home and Statistics show, opened from the switcher on
 * Home. Tanks are listed under their groups; the current one has a tick.
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { GroupHeader } from '@/features/groups/components/group-header';
import { useGroupSections } from '@/features/groups/use-group-sections';
import { spacing } from '@/theme';

import { TankRow } from './components/tank-row';
import { useSelectedTank, useSelectTank } from './selected-tank';

export function SelectTankScreen() {
  const { t } = useTranslation();
  const sectionsQuery = useGroupSections();
  const selectedTankId = useSelectedTank().tank?.id;
  const selectTank = useSelectTank();

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('selectTank.title')} showBackButton />}
    >
      <QueryContent query={sectionsQuery}>
        {(sections) =>
          sections.map(({ group, tanks }) => (
            <View key={group.id} style={styles.section}>
              <GroupHeader name={group.name} />
              {tanks.length === 0 ? (
                <AppText tone="secondary">{t('groups.noTanksInGroup')}</AppText>
              ) : null}
              {tanks.map((tank) => (
                <TankRow
                  key={tank.id}
                  tank={tank}
                  isSelected={tank.id === selectedTankId}
                  accessibilityHint={t('tanks.showOnHome')}
                  onPress={() => {
                    selectTank(tank.id);
                    router.back();
                  }}
                />
              ))}
            </View>
          ))
        }
      </QueryContent>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
});
