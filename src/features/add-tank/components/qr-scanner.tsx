/**
 * The camera view that reads the QR code on a sensor's label. Asks for the
 * camera only here, with a reason; if the user refuses, it explains how to
 * allow it in the phone's settings, and the code can still be typed in.
 * Scanning pauses while a scanned code is being checked.
 */
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, View } from 'react-native';

import { MessageState, LoadingState } from '@/components/state-views';
import { BORDER_WIDTH_HAIRLINE, colors, radii } from '@/theme';

interface QrScannerProps {
  /** Called with each QR code's text while `isPaused` is false. */
  onScan: (payload: string) => void;
  isPaused: boolean;
}

/** Height of the camera view as a share of its width; a square frames a label well. */
const CAMERA_ASPECT_RATIO = 1;

export function QrScanner({ onScan, isPaused }: QrScannerProps) {
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();

  if (permission === null) {
    return <LoadingState />;
  }
  if (!permission.granted) {
    return permission.canAskAgain ? (
      <MessageState
        icon="camera-outline"
        title={t('addTank.scan.cameraTitle')}
        message={t('addTank.scan.cameraReason')}
        action={{
          label: t('addTank.scan.allowCamera'),
          onPress: () => void requestPermission(),
        }}
      />
    ) : (
      <MessageState
        icon="camera-outline"
        title={t('addTank.scan.cameraBlockedTitle')}
        message={t('addTank.scan.cameraBlocked')}
        action={{ label: t('common.openSettings'), onPress: () => void Linking.openSettings() }}
      />
    );
  }

  return (
    <View style={styles.frame} accessibilityLabel={t('addTank.scan.cameraA11y')}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={
          isPaused
            ? undefined
            : (result: BarcodeScanningResult) => {
                onScan(result.data);
              }
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: CAMERA_ASPECT_RATIO,
    borderRadius: radii.xl,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
});
