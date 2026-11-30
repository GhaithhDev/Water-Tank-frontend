/**
 * The heading above a group's tanks ("My house"), with an optional "more"
 * button at the end edge for renaming or deleting the group.
 */
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';
import { spacing } from '@/theme';

interface GroupHeaderProps {
  name: string;
  onOpenOptions?: () => void;
}

export function GroupHeader({ name, onOpenOptions }: GroupHeaderProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <AppText variant="heading" accessibilityRole="header" style={styles.name}>
        {name}
      </AppText>
      {onOpenOptions ? (
        <IconButton
          icon="ellipsis-horizontal"
          accessibilityLabel={t('groups.optionsFor', { name })}
          onPress={onOpenOptions}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  name: { flex: 1 },
});
