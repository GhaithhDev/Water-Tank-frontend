/**
 * Spacing and corner-radius tokens, in density-independent pixels (dp).
 * Use these instead of raw numbers so screens stay consistent.
 */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  // Side padding of every screen in the design.
  screenHorizontal: 20,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  // Cards in the design.
  lg: 18,
  xl: 24,
  // Fully rounded ends (buttons, badges, the language pill).
  pill: 999,
} as const;

/** Border width of the glass cards, in dp. */
export const BORDER_WIDTH_HAIRLINE = 1;
