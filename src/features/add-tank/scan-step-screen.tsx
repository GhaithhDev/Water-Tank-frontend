/**
 * Add tank, step 1: identify the sensor. The user scans the QR code on its
 * label, or types the sensor ID and claim code printed under it. The API
 * then checks the sensor exists and isn't on another account yet, before
 * anything is created.
 */
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { DeviceClaim } from '@/api/mock';
import { FormMessage } from '@/components/form-message';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TextButton } from '@/components/text-button';
import { TextField } from '@/components/text-field';
import { useCheckDeviceClaim } from '@/features/tanks/tank-queries';
import { useFieldErrors } from '@/lib/use-field-errors';
import { useMutationMessage } from '@/lib/use-mutation-message';

import { useAddTankDraft } from './add-tank-draft';
import { StepIntro } from './components/step-intro';
import { QrScanner } from './components/qr-scanner';
import {
  buildDeviceClaim,
  parseDeviceQrCode,
  validateClaimCode,
  validateDeviceId,
} from './device-claim-code';

/** Letters in "WT-" plus six characters. */
const DEVICE_ID_MAX_LENGTH = 9;
const CLAIM_CODE_LENGTH = 6;

function ManualEntry({
  onSubmit,
  isBusy,
}: {
  onSubmit: (claim: DeviceClaim) => void;
  isBusy: boolean;
}) {
  const { t } = useTranslation();
  const [deviceId, setDeviceId] = useState('');
  const [claimCode, setClaimCode] = useState('');
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const errors = useFieldErrors(
    { deviceId: validateDeviceId(deviceId), claimCode: validateClaimCode(claimCode) },
    hasTriedSubmit,
  );

  const submit = () => {
    setHasTriedSubmit(true);
    const claim = buildDeviceClaim(deviceId, claimCode);
    if (claim !== null) {
      onSubmit(claim);
    }
  };

  return (
    <>
      <TextField
        label={t('addTank.scan.deviceIdLabel')}
        placeholder="WT-7K2M9Q"
        value={deviceId}
        onChangeText={setDeviceId}
        error={errors.deviceId}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={DEVICE_ID_MAX_LENGTH}
      />
      <TextField
        label={t('addTank.scan.claimCodeLabel')}
        value={claimCode}
        onChangeText={setClaimCode}
        error={errors.claimCode}
        keyboardType="number-pad"
        maxLength={CLAIM_CODE_LENGTH}
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <PrimaryButton label={t('common.next')} onPress={submit} isBusy={isBusy} />
    </>
  );
}

export function ScanStepScreen() {
  const { t } = useTranslation();
  const { updateDraft } = useAddTankDraft();
  const checkClaim = useCheckDeviceClaim();
  const [isTyping, setIsTyping] = useState(false);
  const [isUnknownQrCode, setIsUnknownQrCode] = useState(false);
  // The camera reports the same code many times a second; handle each code once.
  const lastPayload = useRef<string | null>(null);

  const message = useMutationMessage(checkClaim, {
    'invalid-claim': t('addTank.scan.errors.invalidClaim'),
    'device-already-claimed': t('addTank.scan.errors.alreadyClaimed'),
  });

  const check = (claim: DeviceClaim) => {
    checkClaim.mutate(claim, {
      onSuccess: () => {
        updateDraft({ claim });
        router.push('/add-tank/details');
      },
      onError: () => {
        // Let the same label be scanned again after the user fixes the problem.
        lastPayload.current = null;
      },
    });
  };

  const onScan = (payload: string) => {
    if (payload === lastPayload.current) {
      return;
    }
    lastPayload.current = payload;
    const claim = parseDeviceQrCode(payload);
    setIsUnknownQrCode(claim === null);
    if (claim !== null) {
      check(claim);
    }
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      header={<ScreenHeader title={t('addTank.title')} showBackButton />}
    >
      <StepIntro
        step={1}
        title={t('addTank.scan.title')}
        description={
          isTyping ? t('addTank.scan.typeDescription') : t('addTank.scan.scanDescription')
        }
      />
      {isTyping ? (
        <ManualEntry onSubmit={check} isBusy={checkClaim.isPending} />
      ) : (
        <QrScanner onScan={onScan} isPaused={checkClaim.isPending} />
      )}
      {isUnknownQrCode && !isTyping ? (
        <FormMessage message={t('addTank.scan.errors.notASensor')} />
      ) : null}
      {message ? <FormMessage message={message.message} tone={message.tone} /> : null}
      <TextButton
        label={isTyping ? t('addTank.scan.useCamera') : t('addTank.scan.typeInstead')}
        isCentred
        onPress={() => {
          setIsTyping((current) => !current);
          checkClaim.reset();
        }}
      />
    </Screen>
  );
}
