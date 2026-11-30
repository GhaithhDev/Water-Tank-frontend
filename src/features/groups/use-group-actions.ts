/**
 * The "more" menu on a group header in My Tanks: rename or delete. Deleting
 * asks first, and a group that still has tanks can't be deleted; the API
 * says so and the user is told to move or remove the tanks.
 */
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import type { Group } from '@/api/mock';
import { describeApiError } from '@/lib/api-error';

import { useDeleteGroup } from './group-queries';

export function useGroupActions(): (group: Group) => void {
  const { t } = useTranslation();
  const deleteGroup = useDeleteGroup();

  const confirmDelete = (group: Group) => {
    Alert.alert(
      t('groups.deleteConfirmTitle', { name: group.name }),
      t('groups.deleteConfirmMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('groups.delete'),
          style: 'destructive',
          onPress: () => {
            deleteGroup.mutate(group.id, {
              onError: (error) => {
                Alert.alert(
                  t('groups.deleteFailedTitle'),
                  describeApiError(t, error, { 'group-not-empty': t('groups.errors.notEmpty') }),
                );
              },
            });
          },
        },
      ],
    );
  };

  return (group) => {
    Alert.alert(group.name, undefined, [
      {
        text: t('groups.rename'),
        onPress: () => {
          router.push({ pathname: '/group-form', params: { groupId: group.id } });
        },
      },
      {
        text: t('groups.delete'),
        style: 'destructive',
        onPress: () => {
          confirmDelete(group);
        },
      },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  };
}
