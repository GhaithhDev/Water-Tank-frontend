/**
 * Every piece of text in the app goes through this component, so the font,
 * sizes and colours come from the theme and text scales with the phone's
 * accessibility text-size setting (up to a limit).
 */
import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fontFamilies, MAX_FONT_SCALE, textStyles, type TextVariant } from '@/theme';

export type TextTone =
  'primary' | 'secondary' | 'muted' | 'accent' | 'onLight' | 'onLightSecondary';

const toneColors: Record<TextTone, string> = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
  onLight: colors.textOnLight,
  onLightSecondary: colors.textOnLightSecondary,
};

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
}

export function AppText({ variant = 'body', tone = 'primary', style, ...rest }: AppTextProps) {
  const token = textStyles[variant];
  return (
    <Text
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      style={[
        styles.base,
        {
          fontFamily: fontFamilies[token.weight],
          fontSize: token.fontSize,
          lineHeight: token.lineHeight,
          color: toneColors[tone],
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  // React Native treats 'left' as the start edge: left in English, right in
  // Arabic. Leaving it unset would pin text to the physical left in both.
  // https://docs.expo.dev/guides/localization/ ("Text alignment")
  base: { textAlign: 'left' },
});
