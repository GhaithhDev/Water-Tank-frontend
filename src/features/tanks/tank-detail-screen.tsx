/**
 * One tank in detail, opened from My Tanks: its level, its history chart,
 * its sensor's status, and buttons to show it on Home, edit it or remove it.
 * Removing asks first; the sensor is released so it can be added again.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import type { Tank, TankId } from '@/api/mock';
import { IconButton } from '@/components/icon-button';
import { OfflineBanner } from '@/components/offline-banner';
import { PrimaryButton } from '@/components/primary-button';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SecondaryButton } from '@/components/secondary-button';
import { LevelHistorySection } from '@/features/stats/components/level-history-section';
import { describeApiError } from '@/lib/api-error';

import { DeviceStatusCard } from './components/device-status-card';
import { TankLevelCard } from './components/tank-level-card';
import { useSelectTank } from './selected-tank';
import { useDeleteTank, useTank } from './tank-queries';

function useConfirmRemoveTank(): (tank: Tank) => void {
  const { t } = useTranslation();
  const deleteTank = useDeleteTank();

  return (tank) => {
    Alert.alert(
      t('tankDetail.removeConfirmTitle', { name: tank.name }),
      t('tankDetail.removeConfirmMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.remove'),
          style: 'destructive',
          onPress: () => {
            deleteTank.mutate(tank.id, {
              onSuccess: () => {
                router.back();
              },
              onError: (error) => {
                Alert.alert(t('tankDetail.removeFailedTitle'), describeApiError(t, error));
              },
            });
          },
        },
      ],
    );
  };
}

function TankDetails({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  const selectTank = useSelectTank();
  const confirmRemove = useConfirmRemoveTank();

  return (
    <>
      <TankLevelCard tank={tank} />
      <PrimaryButton
        label={t('tankDetail.showOnHome')}
        onPress={() => {
          selectTank(tank.id);
          router.dismissTo('/');
        }}
      />
      {tank.level.kind === 'measured' ? <LevelHistorySection tank={tank} /> : null}
      <DeviceStatusCard device={tank.device} />
      <SecondaryButton
        label={t('tankDetail.remove')}
        tone="danger"
        onPress={() => {
          confirmRemove(tank);
        }}
      />
    </>
  );
}

export function TankDetailScreen() {
  const { t } = useTranslation();
  const { tankId } = useLocalSearchParams<{ tankId: TankId }>();
  const tankQuery = useTank(tankId);

  return (
    <Screen
      edges={['top', 'bottom']}
      header={
        <ScreenHeader
          title={tankQuery.data?.name ?? t('tankDetail.title')}
          showBackButton
          endAction={
            tankQuery.data ? (
              <IconButton
                icon="create-outline"
                accessibilityLabel={t('tankDetail.edit')}
                onPress={() => {
                  router.push({ pathname: '/tank-edit/[tankId]', params: { tankId } });
                }}
              />
            ) : undefined
          }
        />
      }
    >
      <OfflineBanner dataUpdatedAt={tankQuery.dataUpdatedAt} />
      <QueryContent query={tankQuery}>{(tank) => <TankDetails tank={tank} />}</QueryContent>
    </Screen>
  );
}
