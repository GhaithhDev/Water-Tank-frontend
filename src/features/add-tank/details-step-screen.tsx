/**
 * Add tank, step 2: the tank's name and its group. A new account has no
 * groups yet, so it names its first one here ("My home" is suggested).
 * Someone with groups picks one, or makes a new one.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GroupId } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { ChoiceList } from '@/components/choice-list';
import { PrimaryButton } from '@/components/primary-button';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextField } from '@/components/text-field';
import { useGroups } from '@/features/groups/group-queries';
import { useFieldErrors } from '@/lib/use-field-errors';
import { hasNoProblems, NAME_MAX_LENGTH, validateName } from '@/lib/validation';

import { useAddTankDraft, type GroupChoice } from './add-tank-draft';
import { StepIntro } from './components/step-intro';

const LIMITS = { nameMax: NAME_MAX_LENGTH };
/** The option in the group list that makes a new group. */
const NEW_GROUP_OPTION = 'new-group';

type GroupOption = GroupId | typeof NEW_GROUP_OPTION;

function initialGroupChoice(
  saved: GroupChoice | null,
  firstGroupId: GroupId | undefined,
  defaultNewName: string,
): GroupChoice {
  if (saved !== null) {
    return saved;
  }
  return firstGroupId === undefined
    ? { kind: 'new', name: defaultNewName }
    : { kind: 'existing', groupId: firstGroupId };
}

function DetailsForm({ groups }: { groups: readonly { id: GroupId; name: string }[] }) {
  const { t } = useTranslation();
  const { draft, updateDraft } = useAddTankDraft();
  const [name, setName] = useState(draft.name);
  const [choice, setChoice] = useState(() =>
    initialGroupChoice(draft.groupChoice, groups[0]?.id, t('addTank.details.defaultGroupName')),
  );
  const [newGroupName, setNewGroupName] = useState(
    choice.kind === 'new' ? choice.name : t('addTank.details.defaultGroupName'),
  );
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);

  const problems = {
    name: validateName(name),
    newGroupName: choice.kind === 'new' ? validateName(newGroupName) : null,
  };
  const errors = useFieldErrors(problems, hasTriedSubmit, LIMITS);
  const selectedOption: GroupOption = choice.kind === 'new' ? NEW_GROUP_OPTION : choice.groupId;

  const selectOption = (option: GroupOption) => {
    setChoice(
      option === NEW_GROUP_OPTION
        ? { kind: 'new', name: newGroupName }
        : { kind: 'existing', groupId: option },
    );
  };

  const submit = () => {
    setHasTriedSubmit(true);
    if (!hasNoProblems(problems)) {
      return;
    }
    updateDraft({
      name: name.trim(),
      groupChoice: choice.kind === 'new' ? { kind: 'new', name: newGroupName.trim() } : choice,
    });
    router.push('/add-tank/shape');
  };

  return (
    <>
      <TextField
        label={t('tankForm.nameLabel')}
        placeholder={t('tankForm.namePlaceholder')}
        value={name}
        onChangeText={setName}
        error={errors.name}
        maxLength={NAME_MAX_LENGTH}
        autoCapitalize="words"
      />
      <AppText variant="bodyStrong">{t('tankForm.groupLabel')}</AppText>
      {groups.length > 0 ? (
        <ChoiceList<GroupOption>
          options={[
            ...groups.map((group) => ({ value: group.id, label: group.name })),
            { value: NEW_GROUP_OPTION, label: t('groups.createTitle') },
          ]}
          selectedValue={selectedOption}
          onChange={selectOption}
        />
      ) : (
        <AppText tone="secondary">{t('addTank.details.firstGroupExplanation')}</AppText>
      )}
      {choice.kind === 'new' ? (
        <TextField
          label={t('groups.nameLabel')}
          value={newGroupName}
          onChangeText={setNewGroupName}
          error={errors.newGroupName}
          maxLength={NAME_MAX_LENGTH}
          autoCapitalize="words"
        />
      ) : null}
      <PrimaryButton label={t('common.next')} onPress={submit} />
    </>
  );
}

export function DetailsStepScreen() {
  const { t } = useTranslation();
  const groupsQuery = useGroups();
  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('addTank.title')} showBackButton />}
    >
      <StepIntro
        step={2}
        title={t('addTank.details.title')}
        description={t('addTank.details.description')}
      />
      <QueryContent query={groupsQuery}>{(groups) => <DetailsForm groups={groups} />}</QueryContent>
    </Screen>
  );
}
