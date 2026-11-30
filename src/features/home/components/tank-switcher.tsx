/**
 * The group and tank Home is showing ("My house · Rooftop Tank"), as a
 * button that opens the tank picker. This is the group switcher from the
 * roadmap: picking a tank in another group switches the group too.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import type { Tank } from '@/api/mock';
import { AppText } from '@/components/app-text';
import { useGroups } from '@/features/groups/group-queries';
import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

const ICON_SIZE = 18;

export function TankSwitcher({ tank }: { tank: Tank }) {
  const { t } = useTranslation();
  const groupName = useGroups().data?.find((group) => group.id === tank.groupId)?.name;
  const label =
    groupName === undefined
      ? tank.name
      : t('home.groupAndTank', { groupName, tankName: tank.name });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={t('home.changeTank')}
      onPress={() => {
        router.push('/select-tank');
      }}
      style={({ pressed }) => [styles.switcher, pressed && styles.pressed]}
    >
      <Ionicons name="home" size={ICON_SIZE} color={colors.textSecondary} />
      <AppText tone="secondary" numberOfLines={1} style={styles.label}>
        {label}
      </AppText>
      <Ionicons name="chevron-down" size={ICON_SIZE} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switcher: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfacePressed },
  label: { flexShrink: 1 },
});
