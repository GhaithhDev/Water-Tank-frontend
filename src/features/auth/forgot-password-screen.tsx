/**
 * Forgot password, step 1: the user enters their email and we email them a
 * 6-digit code (ADR 0005). The next screen takes the code and a new password.
 * The reply never says whether the email has an account.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextField } from '@/components/text-field';
import { useFieldErrors } from '@/lib/use-field-errors';
import { useMutationMessage } from '@/lib/use-mutation-message';
import { hasNoProblems } from '@/lib/validation';

import { useRequestPasswordReset } from './auth-queries';
import { validateEmail } from './auth-validation';

export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const requestReset = useRequestPasswordReset();

  const problems = { email: validateEmail(email) };
  const errors = useFieldErrors(problems, hasTriedSubmit);
  const message = useMutationMessage(requestReset);

  const submit = () => {
    setHasTriedSubmit(true);
    if (!hasNoProblems(problems)) {
      return;
    }
    const trimmedEmail = email.trim();
    requestReset.mutate(trimmedEmail, {
      onSuccess: () => {
        router.replace({ pathname: '/reset-password', params: { email: trimmedEmail } });
      },
    });
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('auth.forgotPassword.title')} showBackButton />}
    >
      <AppText tone="secondary">{t('auth.forgotPassword.subtitle')}</AppText>
      <TextField
        label={t('auth.fields.email')}
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="username"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="send"
        onSubmitEditing={submit}
      />
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <PrimaryButton
        label={t('auth.forgotPassword.submit')}
        onPress={submit}
        isBusy={requestReset.isPending}
      />
    </Screen>
  );
}
