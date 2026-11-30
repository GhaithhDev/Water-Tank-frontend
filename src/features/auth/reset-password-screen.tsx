/**
 * Forgot password, step 2: the 6-digit code from the email and a new
 * password. On success the user goes back to log in with the email filled in.
 * "Send the code again" covers an email that never arrived or a code that
 * expired.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextButton } from '@/components/text-button';
import { TextField, type TextFieldHandle } from '@/components/text-field';
import { useFieldErrors } from '@/lib/use-field-errors';
import { useMutationMessage } from '@/lib/use-mutation-message';
import { hasNoProblems } from '@/lib/validation';

import { useConfirmPasswordReset, useRequestPasswordReset } from './auth-queries';
import {
  normaliseResetCode,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  RESET_CODE_LENGTH,
  validateNewPassword,
  validateResetCode,
} from './auth-validation';

const LIMITS = { passwordMin: PASSWORD_MIN_LENGTH, passwordMax: PASSWORD_MAX_LENGTH };

export function ResetPasswordScreen() {
  const { t } = useTranslation();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const passwordRef = useRef<TextFieldHandle>(null);
  const confirmReset = useConfirmPasswordReset();
  const resendCode = useRequestPasswordReset();

  const problems = { code: validateResetCode(code), newPassword: validateNewPassword(newPassword) };
  const errors = useFieldErrors(problems, hasTriedSubmit, LIMITS);
  const confirmMessage = useMutationMessage(confirmReset, {
    'invalid-reset-code': t('auth.errors.invalidResetCode'),
  });
  const resendMessage = useMutationMessage(resendCode);
  const message =
    confirmMessage ??
    resendMessage ??
    (resendCode.isSuccess
      ? { message: t('auth.resetPassword.codeResent', { email }), tone: 'info' as const }
      : { message: t('auth.resetPassword.codeSent', { email }), tone: 'info' as const });

  const returnToSignIn = () => {
    router.dismissTo({ pathname: '/sign-in', params: { email } });
  };

  const submit = () => {
    setHasTriedSubmit(true);
    if (!hasNoProblems(problems)) {
      return;
    }
    confirmReset.mutate(
      { email, code: normaliseResetCode(code), newPassword },
      {
        onSuccess: () => {
          Alert.alert(t('auth.resetPassword.doneTitle'), t('auth.resetPassword.doneMessage'), [
            { text: t('common.gotIt'), onPress: returnToSignIn },
          ]);
        },
      },
    );
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('auth.resetPassword.title')} showBackButton />}
    >
      <FormMessage message={message.message} tone={message.tone} />
      <TextField
        label={t('auth.fields.resetCode')}
        value={code}
        onChangeText={setCode}
        error={errors.code}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={RESET_CODE_LENGTH}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        label={t('auth.fields.newPassword')}
        hint={t('auth.fields.newPasswordHint', LIMITS)}
        value={newPassword}
        onChangeText={setNewPassword}
        error={errors.newPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        autoCapitalize="none"
        maxLength={PASSWORD_MAX_LENGTH}
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <PrimaryButton
        label={t('auth.resetPassword.submit')}
        onPress={submit}
        isBusy={confirmReset.isPending}
      />
      <TextButton
        label={t('auth.resetPassword.resend')}
        isCentred
        disabled={resendCode.isPending}
        onPress={() => {
          resendCode.mutate(email);
        }}
      />
    </Screen>
  );
}
