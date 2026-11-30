/**
 * The four bottom tabs: Home, Stats, Notifications (with an unread badge) and
 * Settings. In Arabic the tab order runs right to left.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useUnreadNotificationCount } from '@/features/alerts/notification-queries';
import { colors, fontFamilies, textStyles } from '@/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const TAB_ICON_SIZE = 24;

function TabIcon({ name, color }: { name: IoniconName; color: ColorValue }) {
  // React Navigation passes the tint colour as a string.
  return (
    <Ionicons
      name={name}
      size={TAB_ICON_SIZE}
      color={typeof color === 'string' ? color : undefined}
    />
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const { data: unreadCount } = useUnreadNotificationCount();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: { backgroundColor: colors.tabBar, borderTopColor: colors.tabBarBorder },
        tabBarLabelStyle: {
          fontFamily: fontFamilies.medium,
          fontSize: textStyles.caption.fontSize,
        },
        tabBarBadgeStyle: { backgroundColor: colors.badge },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: t('tabs.stats'),
          tabBarIcon: ({ color }) => <TabIcon name="stats-chart" color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: t('tabs.notifications'),
          tabBarIcon: ({ color }) => <TabIcon name="notifications" color={color} />,
          tabBarBadge: unreadCount !== undefined && unreadCount > 0 ? unreadCount : undefined,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.settings'),
          tabBarIcon: ({ color }) => <TabIcon name="settings" color={color} />,
        }}
      />
    </Tabs>
  );
}
