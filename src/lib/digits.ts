/**
 * Arabic keyboards type Arabic-Indic digits (٠١٢…), and some phones type the
 * Persian forms (۰۱۲…). Codes and sizes users type are converted to Western
 * digits (012…) before they are checked or sent, so "٤٨٣٩٢٠" works like
 * "483920".
 */

// Unicode code points of the zero digit in each script.
const ARABIC_INDIC_ZERO = 0x0660;
const EXTENDED_ARABIC_INDIC_ZERO = 0x06f0;
const WESTERN_ZERO = '0'.charCodeAt(0);
const DIGITS_IN_SCRIPT = 10;

function westernDigitFor(codePoint: number): string | null {
  for (const zero of [ARABIC_INDIC_ZERO, EXTENDED_ARABIC_INDIC_ZERO]) {
    if (codePoint >= zero && codePoint < zero + DIGITS_IN_SCRIPT) {
      return String.fromCharCode(WESTERN_ZERO + codePoint - zero);
    }
  }
  return null;
}

export function toWesternDigits(text: string): string {
  return Array.from(text, (character) => {
    const codePoint = character.codePointAt(0);
    return (codePoint === undefined ? null : westernDigitFor(codePoint)) ?? character;
  }).join('');
}
