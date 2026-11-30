/**
 * Create an account with a name, email and password. The new account starts
 * as its own household with no tanks; Home then offers to add a tank or to
 * join someone else's household.
 */
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextButton } from '@/components/text-button';
import { TextField, type TextFieldHandle } from '@/components/text-field';
import { LanguageToggle } from '@/features/settings/components/language-toggle';
import { useFieldErrors } from '@/lib/use-field-errors';
import { useMutationMessage } from '@/lib/use-mutation-message';
import { hasNoProblems, NAME_MAX_LENGTH, validateName } from '@/lib/validation';

import { useSignUp } from './auth-queries';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateNewPassword,
} from './auth-validation';

const LIMITS = {
  nameMax: NAME_MAX_LENGTH,
  passwordMin: PASSWORD_MIN_LENGTH,
  passwordMax: PASSWORD_MAX_LENGTH,
};

export function SignUpScreen() {
  const { t } = useTranslation();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const emailRef = useRef<TextFieldHandle>(null);
  const passwordRef = useRef<TextFieldHandle>(null);
  const signUp = useSignUp();

  const problems = {
    displayName: validateName(displayName),
    email: validateEmail(email),
    password: validateNewPassword(password),
  };
  const errors = useFieldErrors(problems, hasTriedSubmit, LIMITS);
  const message = useMutationMessage(signUp, {
    'email-taken': t('auth.errors.emailTaken'),
  });

  const submit = () => {
    setHasTriedSubmit(true);
    if (hasNoProblems(problems)) {
      signUp.mutate({ displayName: displayName.trim(), email: email.trim(), password });
    }
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('auth.signUp.title')} endAction={<LanguageToggle />} />}
    >
      <AppText tone="secondary">{t('auth.signUp.subtitle')}</AppText>
      <TextField
        label={t('auth.fields.name')}
        value={displayName}
        onChangeText={setDisplayName}
        error={errors.displayName}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        maxLength={NAME_MAX_LENGTH}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <TextField
        ref={emailRef}
        label={t('auth.fields.email')}
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="username"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        label={t('auth.fields.password')}
        hint={t('auth.fields.newPasswordHint', LIMITS)}
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        autoCapitalize="none"
        maxLength={PASSWORD_MAX_LENGTH}
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <PrimaryButton label={t('auth.signUp.submit')} onPress={submit} isBusy={signUp.isPending} />
      <TextButton
        label={t('auth.signUp.toSignIn')}
        isCentred
        onPress={() => {
          router.replace('/sign-in');
        }}
      />
    </Screen>
  );
}
