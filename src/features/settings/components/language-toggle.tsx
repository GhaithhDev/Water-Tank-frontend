/**
 * The "EN | العربية" pill from the Home header: shows both languages with the
 * current one highlighted; tapping it switches to the other. Switching to a
 * language with a different reading direction reloads the app (see
 * src/i18n/layout-direction.ts).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BORDER_WIDTH_HAIRLINE, colors, radii, spacing } from '@/theme';

import { useLanguageSwitch } from '../use-language-switch';

const GLOBE_ICON_SIZE = 18;

export function LanguageToggle() {
  const { t } = useTranslation();
  const { currentLanguage, nextLanguage, isSwitching, switchLanguage } = useLanguageSwitch();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('languages.switchTo', { language: t(`languages.${nextLanguage}`) })}
      accessibilityState={{ busy: isSwitching }}
      disabled={isSwitching}
      onPress={switchLanguage}
      style={styles.pill}
    >
      <Ionicons name="globe-outline" size={GLOBE_ICON_SIZE} color={colors.textSecondary} />
      <AppText variant="label" tone={currentLanguage === 'en' ? 'primary' : 'muted'}>
        {t('languages.enShort')}
      </AppText>
      <View style={styles.divider} />
      <AppText variant="label" tone={currentLanguage === 'ar' ? 'primary' : 'muted'}>
        {t('languages.ar')}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: BORDER_WIDTH_HAIRLINE,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  divider: {
    width: BORDER_WIDTH_HAIRLINE,
    alignSelf: 'stretch',
    backgroundColor: colors.surfaceBorder,
  },
});
