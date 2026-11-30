/**
 * Join someone's household with the invite code they sent. Afterwards the
 * user sees that household's tanks on Home. Only an account without tanks
 * can join, so nobody's own tanks are lost by accident.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { AppText } from '@/components/app-text';
import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextField } from '@/components/text-field';
import { useFieldErrors } from '@/lib/use-field-errors';
import { useMutationMessage } from '@/lib/use-mutation-message';
import { hasNoProblems } from '@/lib/validation';

import { useJoinHousehold } from './household-queries';
import {
  INVITE_CODE_INPUT_MAX_LENGTH,
  normaliseInviteCode,
  validateInviteCode,
} from './invite-code';

export function JoinHouseholdScreen() {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const join = useJoinHousehold();

  const problems = { code: validateInviteCode(code) };
  const errors = useFieldErrors(problems, hasTriedSubmit);
  const message = useMutationMessage(join, {
    'invalid-invite': t('sharing.join.errors.invalidInvite'),
    'household-not-empty': t('sharing.join.errors.householdNotEmpty'),
  });

  const submit = () => {
    setHasTriedSubmit(true);
    if (!hasNoProblems(problems)) {
      return;
    }
    join.mutate(normaliseInviteCode(code), {
      onSuccess: () => {
        Alert.alert(t('sharing.join.doneTitle'), t('sharing.join.doneMessage'));
        router.dismissTo('/');
      },
    });
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('sharing.join.title')} showBackButton />}
    >
      <AppText tone="secondary">{t('sharing.join.description')}</AppText>
      <TextField
        label={t('sharing.join.codeLabel')}
        placeholder="ABCD-2345"
        value={code}
        onChangeText={setCode}
        error={errors.code}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={INVITE_CODE_INPUT_MAX_LENGTH}
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <PrimaryButton label={t('sharing.join.submit')} onPress={submit} isBusy={join.isPending} />
    </Screen>
  );
}
