/**
 * A card with an icon, a short title and a big value, like "Water amount /
 * 1,440 litres" on Home or "Fills this month / 4 times" on Statistics.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { Card } from './card';

interface StatCardProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  value: string;
}

const ICON_SIZE = 26;

export function StatCard({ icon, title, value }: StatCardProps) {
  return (
    <Card style={styles.card}>
      <View accessible style={styles.content}>
        <Ionicons name={icon} size={ICON_SIZE} color={colors.accent} />
        <AppText variant="label" tone="secondary">
          {title}
        </AppText>
        <AppText variant="heading">{value}</AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1 },
  content: { gap: spacing.xs },
});
