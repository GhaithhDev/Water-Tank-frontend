/**
 * My Tanks, opened from Home and Settings: every tank under its group's
 * heading. Tapping a tank opens its details. Each group heading has a menu to
 * rename or delete the group; "+", "Add new tank" and "New group" are at the
 * top and bottom.
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';
import { OfflineBanner } from '@/components/offline-banner';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SecondaryButton } from '@/components/secondary-button';
import { MessageState } from '@/components/state-views';
import { GroupHeader } from '@/features/groups/components/group-header';
import type { GroupSection } from '@/features/groups/group-sections';
import { useGroupActions } from '@/features/groups/use-group-actions';
import { useGroupSections } from '@/features/groups/use-group-sections';
import { spacing } from '@/theme';

import { TankRow } from './components/tank-row';

function openAddTank() {
  router.push('/add-tank/scan');
}

function GroupTanks({ section }: { section: GroupSection }) {
  const { t } = useTranslation();
  const openGroupActions = useGroupActions();
  return (
    <View style={styles.section}>
      <GroupHeader
        name={section.group.name}
        onOpenOptions={() => {
          openGroupActions(section.group);
        }}
      />
      {section.tanks.length === 0 ? (
        <AppText tone="secondary">{t('groups.noTanksInGroup')}</AppText>
      ) : null}
      {section.tanks.map((tank) => (
        <TankRow
          key={tank.id}
          tank={tank}
          accessibilityHint={t('tanks.openDetails')}
          onPress={() => {
            router.push({ pathname: '/tank-details/[tankId]', params: { tankId: tank.id } });
          }}
        />
      ))}
    </View>
  );
}

export function MyTanksScreen() {
  const { t } = useTranslation();
  const sectionsQuery = useGroupSections();

  return (
    <Screen
      edges={['top', 'bottom']}
      header={
        <ScreenHeader
          title={t('tanks.title')}
          showBackButton
          endAction={
            <IconButton icon="add" accessibilityLabel={t('tanks.addTank')} onPress={openAddTank} />
          }
        />
      }
    >
      <OfflineBanner dataUpdatedAt={sectionsQuery.dataUpdatedAt} />
      <QueryContent
        query={sectionsQuery}
        isEmpty={(sections) => sections.length === 0}
        empty={
          <MessageState
            icon="water-outline"
            title={t('tanks.emptyTitle')}
            message={t('tanks.emptyMessage')}
          />
        }
      >
        {(sections) =>
          sections.map((section) => <GroupTanks key={section.group.id} section={section} />)
        }
      </QueryContent>
      <SecondaryButton label={t('tanks.addTank')} onPress={openAddTank} />
      <SecondaryButton
        label={t('groups.createTitle')}
        onPress={() => {
          router.push('/group-form');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
});
