/** Animation durations in milliseconds, shared so motion feels consistent. */
export const durations = {
  // Press feedback and small state changes.
  short: 150,
  // Screen elements appearing or switching.
  medium: 250,
  // The water level and percentage ring filling up.
  long: 900,
} as const;
