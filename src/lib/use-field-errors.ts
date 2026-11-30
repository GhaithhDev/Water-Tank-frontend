/**
 * Turns a form's field problems into messages, but only once the user has
 * tried to submit: nobody wants "This field is required" before typing.
 */
import { useTranslation } from 'react-i18next';

import type { ValidationProblem } from './validation';

/**
 * Numbers the messages mention, e.g. `{ passwordMin: 8 }` for "At least 8
 * characters". Each form passes the limits its own checks use.
 */
export type ValidationValues = Record<string, number>;

export function useFieldErrors<Field extends string>(
  /** Fields a form doesn't show right now (e.g. sizes of another shape) may be left out. */
  problems: Partial<Record<Field, ValidationProblem | null>>,
  isShown: boolean,
  values: ValidationValues = {},
): Record<Field, string | null> {
  const { t } = useTranslation();
  const fields = Object.keys(problems) as Field[];
  return Object.fromEntries(
    fields.map((field) => {
      const problem: ValidationProblem | null = problems[field] ?? null;
      return [field, isShown && problem !== null ? t(`validation.${problem}`, values) : null];
    }),
  ) as Record<Field, string | null>;
}
