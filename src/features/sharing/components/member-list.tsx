/**
 * Everyone in the household, with their role. The owner can remove members
 * (after confirming); the current user is marked "you".
 */
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';

import type { HouseholdMember } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { IconButton } from '@/components/icon-button';
import { Pill } from '@/components/pill';
import { describeApiError } from '@/lib/api-error';
import { colors, spacing } from '@/theme';

import { useRemoveMember } from '../household-queries';

interface MemberListProps {
  members: readonly HouseholdMember[];
  canRemoveMembers: boolean;
}

function MemberRow({ member, canRemove }: { member: HouseholdMember; canRemove: boolean }) {
  const { t } = useTranslation();
  const removeMember = useRemoveMember();
  const name = member.isCurrentUser
    ? t('sharing.members.you', { name: member.displayName })
    : member.displayName;

  const confirmRemove = () => {
    Alert.alert(
      t('sharing.members.removeTitle', { name: member.displayName }),
      t('sharing.members.removeMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.remove'),
          style: 'destructive',
          onPress: () => {
            removeMember.mutate(member.userId, {
              onError: (error) => {
                Alert.alert(t('sharing.members.removeFailedTitle'), describeApiError(t, error));
              },
            });
          },
        },
      ],
    );
  };

  return (
    <View style={styles.row}>
      <AppText variant="bodyStrong" style={styles.name}>
        {name}
      </AppText>
      <Pill
        label={t(`sharing.members.roles.${member.role}`)}
        color={member.role === 'owner' ? colors.accent : colors.textSecondary}
        backgroundColor={member.role === 'owner' ? colors.accentSoft : colors.surfacePressed}
      />
      {canRemove ? (
        <IconButton
          icon="person-remove-outline"
          accessibilityLabel={t('sharing.members.removeA11y', { name: member.displayName })}
          disabled={removeMember.isPending}
          onPress={confirmRemove}
        />
      ) : null}
    </View>
  );
}

export function MemberList({ members, canRemoveMembers }: MemberListProps) {
  const { t } = useTranslation();
  return (
    <Card style={styles.card}>
      <AppText variant="heading" accessibilityRole="header">
        {t('sharing.members.title')}
      </AppText>
      {members.map((member) => (
        <MemberRow
          key={member.userId}
          member={member}
          canRemove={canRemoveMembers && !member.isCurrentUser}
        />
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1 },
});
