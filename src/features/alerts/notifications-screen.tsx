/**
 * Notifications tab: every alert, newest first, loaded page by page as the
 * user scrolls, with pull-to-refresh. The header's delete button clears the
 * list after a confirmation.
 */
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, FlatList, StyleSheet } from 'react-native';

import type { AppNotification } from '@/api/mock';
import { IconButton } from '@/components/icon-button';
import { OfflineBanner } from '@/components/offline-banner';
import { QueryContent } from '@/components/query-content';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { MessageState } from '@/components/state-views';
import { colors, spacing } from '@/theme';

import { NotificationRow } from './components/notification-row';
import { useDeleteAllNotifications, useNotifications } from './notification-queries';
import { useOpenNotification } from './use-open-notification';

function hasNoNotifications(data: { pages: { items: AppNotification[] }[] }): boolean {
  return data.pages.every((page) => page.items.length === 0);
}

function DeleteAllButton({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation();
  const { mutate: deleteAll } = useDeleteAllNotifications();

  const confirmDelete = () => {
    Alert.alert(t('notifications.deleteConfirmTitle'), t('notifications.deleteConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('notifications.deleteConfirm'),
        style: 'destructive',
        onPress: () => {
          deleteAll();
        },
      },
    ]);
  };

  return (
    <IconButton
      icon="trash-outline"
      accessibilityLabel={t('notifications.deleteAll')}
      disabled={disabled}
      onPress={confirmDelete}
    />
  );
}

export function NotificationsScreen() {
  const { t } = useTranslation();
  const notificationsQuery = useNotifications();
  const openNotification = useOpenNotification();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isRefetching, refetch } =
    notificationsQuery;
  const isListEmpty = data === undefined || hasNoNotifications(data);

  return (
    <Screen
      scrollable={false}
      header={
        <ScreenHeader
          title={t('notifications.title')}
          endAction={<DeleteAllButton disabled={isListEmpty} />}
        />
      }
    >
      <OfflineBanner dataUpdatedAt={notificationsQuery.dataUpdatedAt} />
      <QueryContent
        query={notificationsQuery}
        isEmpty={hasNoNotifications}
        empty={
          <MessageState
            icon="notifications-off-outline"
            title={t('notifications.emptyTitle')}
            message={t('notifications.emptyMessage')}
          />
        }
      >
        {(loaded) => (
          <FlatList
            data={loaded.pages.flatMap((page) => page.items)}
            keyExtractor={(notification) => notification.id}
            renderItem={({ item }) => (
              <NotificationRow notification={item} onPress={openNotification} />
            )}
            contentContainerStyle={styles.list}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                void fetchNextPage();
              }
            }}
            refreshing={isRefetching && !isFetchingNextPage}
            onRefresh={() => void refetch()}
            ListFooterComponent={
              isFetchingNextPage ? <ActivityIndicator color={colors.accent} /> : undefined
            }
          />
        )}
      </QueryContent>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingBottom: spacing.xxl },
});
