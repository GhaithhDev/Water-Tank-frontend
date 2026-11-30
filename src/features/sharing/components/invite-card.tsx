/**
 * The owner's invite code on the sharing screen: the code in large letters,
 * when it expires, a Share button (WhatsApp, SMS, anything the phone offers)
 * and a way to replace it with a new code. Without a code, one button makes
 * the first.
 */
import { useTranslation } from 'react-i18next';
import { Alert, Share, StyleSheet } from 'react-native';

import type { HouseholdInvite } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { PrimaryButton } from '@/components/primary-button';
import { TextButton } from '@/components/text-button';
import { useAppLanguage } from '@/i18n/use-app-language';
import { describeApiError } from '@/lib/api-error';
import { formatTimeAgo } from '@/lib/format/format-date';
import { isolateLeftToRight } from '@/lib/format/format-number';
import { spacing } from '@/theme';

import { useCreateInvite } from '../household-queries';
import { formatInviteCode } from '../invite-code';

export function InviteCard({ invite }: { invite: HouseholdInvite | null }) {
  const { t } = useTranslation();
  const language = useAppLanguage();
  const createInvite = useCreateInvite();

  const makeCode = () => {
    createInvite.mutate(undefined, {
      onError: (error) => {
        Alert.alert(t('sharing.invite.createFailedTitle'), describeApiError(t, error));
      },
    });
  };

  if (invite === null) {
    return (
      <Card style={styles.card}>
        <AppText tone="secondary">{t('sharing.invite.none')}</AppText>
        <PrimaryButton
          label={t('sharing.invite.create')}
          onPress={makeCode}
          isBusy={createInvite.isPending}
        />
      </Card>
    );
  }

  const code = formatInviteCode(invite.code);
  const confirmNewCode = () => {
    Alert.alert(t('sharing.invite.replaceTitle'), t('sharing.invite.replaceMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('sharing.invite.replace'), onPress: makeCode },
    ]);
  };

  return (
    <Card style={styles.card}>
      <AppText variant="label" tone="secondary">
        {t('sharing.invite.codeLabel')}
      </AppText>
      <AppText variant="title" selectable style={styles.code}>
        {isolateLeftToRight(code)}
      </AppText>
      <AppText variant="caption" tone="muted">
        {t('sharing.invite.expires', {
          timeFromNow: formatTimeAgo(invite.expiresAt, new Date(), language),
        })}
      </AppText>
      <PrimaryButton
        label={t('sharing.invite.share')}
        onPress={() => {
          void Share.share({ message: t('sharing.invite.shareMessage', { code }) });
        }}
      />
      <TextButton
        label={t('sharing.invite.replace')}
        isCentred
        disabled={createInvite.isPending}
        onPress={confirmNewCode}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  code: { textAlign: 'center' },
});
