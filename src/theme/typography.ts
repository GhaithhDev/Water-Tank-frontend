/**
 * Font and text-style tokens. IBM Plex Sans Arabic covers Arabic and Latin in
 * one family, so both languages share the same styles.
 *
 * Android ignores `fontWeight` for custom fonts, so each weight is its own
 * font family; text picks a family by weight instead of setting `fontWeight`.
 */
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';

export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

/** Font family names registered with expo-font, one per weight. */
export const fontFamilies: Record<FontWeight, string> = {
  regular: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  semibold: 'IBMPlexSansArabic_600SemiBold',
  bold: 'IBMPlexSansArabic_700Bold',
};

/** Font files to load at startup, keyed by the family names above. */
export const fontAssets = {
  [fontFamilies.regular]: IBMPlexSansArabic_400Regular,
  [fontFamilies.medium]: IBMPlexSansArabic_500Medium,
  [fontFamilies.semibold]: IBMPlexSansArabic_600SemiBold,
  [fontFamilies.bold]: IBMPlexSansArabic_700Bold,
};

interface TextStyleToken {
  /** Font size in dp, before the user's text-size setting is applied. */
  fontSize: number;
  /** Line height in dp; Arabic needs more room than Latin above and below. */
  lineHeight: number;
  weight: FontWeight;
}

export const textStyles = {
  // The big level number on Home ("72%").
  display: { fontSize: 56, lineHeight: 68, weight: 'bold' },
  // Screen titles and the Home greeting.
  title: { fontSize: 24, lineHeight: 36, weight: 'bold' },
  // Card values ("1,440 litres") and section titles.
  heading: { fontSize: 20, lineHeight: 30, weight: 'semibold' },
  bodyStrong: { fontSize: 16, lineHeight: 26, weight: 'semibold' },
  body: { fontSize: 16, lineHeight: 26, weight: 'regular' },
  label: { fontSize: 14, lineHeight: 22, weight: 'medium' },
  caption: { fontSize: 12, lineHeight: 18, weight: 'regular' },
} as const satisfies Record<string, TextStyleToken>;

export type TextVariant = keyof typeof textStyles;

/**
 * Upper limit on how far the phone's text-size setting may enlarge text.
 * Text still scales for accessibility, but very large settings would push
 * the big display numbers off the screen.
 */
export const MAX_FONT_SCALE = 1.6;
