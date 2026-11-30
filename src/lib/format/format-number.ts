/**
 * Number formatting for display. Both languages use Western digits with a
 * thousands separator ("1,440"), as in the design (PROJECT_CONTEXT §6), so the
 * formatter is fixed to en-US rather than following the app language, which
 * would switch Arabic to Arabic-Indic digits.
 */

const westernDigits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

// Unicode "left-to-right isolate" and "pop directional isolate". Inside Arabic
// text the bidi algorithm would otherwise move the % sign and show "%15".
const LTR_ISOLATE_START = '\u2066';
const LTR_ISOLATE_END = '\u2069';

/**
 * Keeps text that reads left to right (a code, "72%") in one piece and in
 * order when it sits inside Arabic text.
 */
export function isolateLeftToRight(text: string): string {
  return `${LTR_ISOLATE_START}${text}${LTR_ISOLATE_END}`;
}

/**
 * A level as shown to users: "72%". Kept as one left-to-right unit so it
 * reads "72%" inside Arabic sentences too, as in the design.
 */
export function formatPercent(value: number): string {
  return isolateLeftToRight(`${formatWholeNumber(value)}%`);
}

/** Whole number with thousands separators, e.g. 1440 → "1,440". */
export function formatWholeNumber(value: number): string {
  return westernDigits.format(value);
}
