/**
 * Log in with email and password, shown after onboarding and after logging
 * out. Links to sign up and to forgot password. The language can be switched
 * here too, since nobody should have to log in in a language they can't read.
 */
import { router, useLocalSearchParams } from 'expo-router';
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
import { hasNoProblems } from '@/lib/validation';

import { useSignIn } from './auth-queries';
import { validateEmail } from './auth-validation';

export function SignInScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const passwordRef = useRef<TextFieldHandle>(null);
  const signIn = useSignIn();

  const problems = {
    email: validateEmail(email),
    password: password === '' ? ('required' as const) : null,
  };
  const errors = useFieldErrors(problems, hasTriedSubmit);
  const message = useMutationMessage(signIn, {
    'invalid-credentials': t('auth.errors.invalidCredentials'),
  });

  const submit = () => {
    setHasTriedSubmit(true);
    if (hasNoProblems(problems)) {
      signIn.mutate({ email: email.trim(), password });
    }
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('auth.signIn.title')} endAction={<LanguageToggle />} />}
    >
      <AppText tone="secondary">{t('auth.signIn.subtitle')}</AppText>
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
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        label={t('auth.fields.password')}
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <TextButton
        label={t('auth.signIn.forgotPassword')}
        onPress={() => {
          router.push({ pathname: '/forgot-password', params: { email: email.trim() } });
        }}
      />
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <PrimaryButton label={t('auth.signIn.submit')} onPress={submit} isBusy={signIn.isPending} />
      <TextButton
        label={t('auth.signIn.toSignUp')}
        isCentred
        onPress={() => {
          router.replace('/sign-up');
        }}
      />
    </Screen>
  );
}
