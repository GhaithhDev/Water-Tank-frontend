/**
 * Create a group ("Farm", "Parents' house") or rename one. Opened from My
 * Tanks; with a `groupId` it renames that group, without one it creates.
 * Renaming waits for the groups to load so the field starts with the
 * current name.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GroupId } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { MessageState } from '@/components/state-views';
import { TextField } from '@/components/text-field';
import { useFieldErrors } from '@/lib/use-field-errors';
import { useMutationMessage } from '@/lib/use-mutation-message';
import { hasNoProblems, NAME_MAX_LENGTH, validateName } from '@/lib/validation';

import { useCreateGroup, useGroups, useRenameGroup } from './group-queries';

const LIMITS = { nameMax: NAME_MAX_LENGTH };

interface GroupNameFormProps {
  /** The group to rename; undefined to create a new one. */
  groupId: GroupId | undefined;
  initialName: string;
}

function GroupNameForm({ groupId, initialName }: GroupNameFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initialName);
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const createGroup = useCreateGroup();
  const renameGroup = useRenameGroup();
  const mutation = groupId === undefined ? createGroup : renameGroup;

  const problems = { name: validateName(name) };
  const errors = useFieldErrors(problems, hasTriedSubmit, LIMITS);
  const message = useMutationMessage(mutation, {
    'not-found': t('groups.errors.notFound'),
  });

  const submit = () => {
    setHasTriedSubmit(true);
    if (!hasNoProblems(problems)) {
      return;
    }
    const input = { name: name.trim() };
    const close = () => {
      router.back();
    };
    if (groupId === undefined) {
      createGroup.mutate(input, { onSuccess: close });
    } else {
      renameGroup.mutate({ groupId, input }, { onSuccess: close });
    }
  };

  return (
    <>
      <AppText tone="secondary">{t('groups.explanation')}</AppText>
      <TextField
        label={t('groups.nameLabel')}
        placeholder={t('groups.namePlaceholder')}
        value={name}
        onChangeText={setName}
        error={errors.name}
        maxLength={NAME_MAX_LENGTH}
        autoCapitalize="words"
        autoFocus
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <PrimaryButton label={t('common.save')} onPress={submit} isBusy={mutation.isPending} />
    </>
  );
}

function RenameGroup({ groupId }: { groupId: GroupId }) {
  const { t } = useTranslation();
  const groupsQuery = useGroups();
  return (
    <QueryContent query={groupsQuery}>
      {(groups) => {
        const group = groups.find((candidate) => candidate.id === groupId);
        return group ? (
          <GroupNameForm groupId={groupId} initialName={group.name} />
        ) : (
          <MessageState
            icon="folder-open-outline"
            title={t('groups.errors.notFound')}
            message={t('groups.errors.notFoundHint')}
          />
        );
      }}
    </QueryContent>
  );
}

export function GroupFormScreen() {
  const { t } = useTranslation();
  const { groupId } = useLocalSearchParams<{ groupId?: GroupId }>();

  return (
    <Screen
      edges={['top', 'bottom']}
      header={
        <ScreenHeader
          title={groupId === undefined ? t('groups.createTitle') : t('groups.renameTitle')}
          showBackButton
        />
      }
    >
      {groupId === undefined ? (
        <GroupNameForm groupId={undefined} initialName="" />
      ) : (
        <RenameGroup groupId={groupId} />
      )}
    </Screen>
  );
}
