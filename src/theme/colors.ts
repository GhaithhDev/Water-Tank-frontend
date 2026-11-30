/**
 * Colour tokens, sampled from docs/design/screens.png. Brand colours are not
 * final (ROADMAP open decisions); change them here and nowhere else.
 */
export const colors = {
  // Dark navy gradient behind every screen, lighter at the top.
  backgroundTop: '#123574',
  backgroundBottom: '#071330',

  // Glass-like cards: a faint white fill with a cool blue border.
  surface: 'rgba(255, 255, 255, 0.06)',
  surfacePressed: 'rgba(255, 255, 255, 0.12)',
  surfaceBorder: 'rgba(140, 180, 255, 0.22)',
  // Light cards used in the notifications list and the alert modal.
  surfaceLight: '#EDF3FF',
  surfaceLightBorder: 'rgba(255, 255, 255, 0.6)',

  textPrimary: '#FFFFFF',
  textSecondary: '#B7C6E8',
  textMuted: '#8193BC',
  textOnLight: '#0B1B3F',
  textOnLightSecondary: '#4A5B80',

  accent: '#2E8BFF',
  accentStrong: '#1667E0',
  accentSoft: 'rgba(46, 139, 255, 0.2)',

  // Tank status colours (Good / Medium / Low).
  statusGood: '#22C55E',
  statusGoodSoft: 'rgba(34, 197, 94, 0.18)',
  statusMedium: '#F5A524',
  statusMediumSoft: 'rgba(245, 165, 36, 0.18)',
  statusLow: '#EF4444',
  statusLowSoft: 'rgba(239, 68, 68, 0.18)',

  tabBar: '#0A1838',
  tabBarBorder: 'rgba(140, 180, 255, 0.14)',
  tabInactive: '#93A3C8',
  badge: '#EF4444',

  // Dims the screen behind modals.
  overlay: 'rgba(3, 10, 30, 0.72)',
} as const;

export type ColorToken = keyof typeof colors;
