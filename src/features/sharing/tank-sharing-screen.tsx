/**
 * Tank sharing, from Settings: who is in the household, and for the owner
 * the invite code to bring someone in (ADR 0005). A member can leave, which
 * gives them a new, empty household of their own. Anyone can join another
 * household from here.
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import type { Household } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { OfflineBanner } from '@/components/offline-banner';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SecondaryButton } from '@/components/secondary-button';
import { describeApiError } from '@/lib/api-error';

import { InviteCard } from './components/invite-card';
import { MemberList } from './components/member-list';
import { useHousehold, useLeaveHousehold } from './household-queries';

function useConfirmLeave(): () => void {
  const { t } = useTranslation();
  const leave = useLeaveHousehold();
  return () => {
    Alert.alert(t('sharing.leave.confirmTitle'), t('sharing.leave.confirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('sharing.leave.button'),
        style: 'destructive',
        onPress: () => {
          leave.mutate(undefined, {
            onSuccess: () => {
              router.dismissTo('/');
            },
            onError: (error) => {
              Alert.alert(
                t('sharing.leave.failedTitle'),
                describeApiError(t, error, {
                  'owner-cannot-leave': t('sharing.leave.ownerCannotLeave'),
                }),
              );
            },
          });
        },
      },
    ]);
  };
}

function HouseholdDetails({ household }: { household: Household }) {
  const { t } = useTranslation();
  const confirmLeave = useConfirmLeave();
  const isOwner = household.members.some(
    (member) => member.isCurrentUser && member.role === 'owner',
  );

  return (
    <>
      {isOwner ? (
        <InviteCard invite={household.activeInvite} />
      ) : (
        <AppText tone="secondary">{t('sharing.memberNote')}</AppText>
      )}
      <MemberList members={household.members} canRemoveMembers={isOwner} />
      {isOwner ? null : (
        <SecondaryButton label={t('sharing.leave.button')} tone="danger" onPress={confirmLeave} />
      )}
    </>
  );
}

export function TankSharingScreen() {
  const { t } = useTranslation();
  const householdQuery = useHousehold();

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('sharing.title')} showBackButton />}
    >
      <OfflineBanner dataUpdatedAt={householdQuery.dataUpdatedAt} />
      <AppText tone="secondary">{t('sharing.description')}</AppText>
      <QueryContent query={householdQuery}>
        {(household) => <HouseholdDetails household={household} />}
      </QueryContent>
      <SecondaryButton
        label={t('sharing.join.title')}
        onPress={() => {
          router.push('/join-household');
        }}
      />
    </Screen>
  );
}
