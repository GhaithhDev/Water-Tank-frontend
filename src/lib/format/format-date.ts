/**
 * Date and time formatting for display. The API sends UTC; everything is shown
 * in the household's time zone (Asia/Amman until users can choose one), in the
 * app language, with Western digits (date-fns' Arabic locale keeps them).
 */
import { tz } from '@date-fns/tz';
import { format, formatDistanceStrict, type Locale } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

import type { AppLanguage } from '@/i18n/languages';

/** Time zone times are shown in (CLAUDE.md §5). Becomes a user setting later. */
export const DISPLAY_TIME_ZONE = 'Asia/Amman';

const DATE_LOCALES: Record<AppLanguage, Locale> = { ar, en: enUS };

function formatInDisplayZone(isoDateTime: string, pattern: string, language: AppLanguage): string {
  return format(new Date(isoDateTime), pattern, {
    locale: DATE_LOCALES[language],
    in: tz(DISPLAY_TIME_ZONE),
  });
}

/** How long ago something happened: "5 minutes ago" / "منذ 5 دقائق". */
export function formatTimeAgo(isoDateTime: string, now: Date, language: AppLanguage): string {
  return formatDistanceStrict(new Date(isoDateTime), now, {
    locale: DATE_LOCALES[language],
    addSuffix: true,
  });
}

/** Clock time: "9:15 AM" / "9:15 ص". */
export function formatClockTime(isoDateTime: string, language: AppLanguage): string {
  return formatInDisplayZone(isoDateTime, 'h:mm a', language);
}

/** Short clock hour for chart axes: "6 AM" / "6 ص". */
export function formatHour(isoDateTime: string, language: AppLanguage): string {
  return formatInDisplayZone(isoDateTime, 'h a', language);
}

/** Full weekday name: "Tuesday" / "الثلاثاء". */
export function formatWeekday(isoDateTime: string, language: AppLanguage): string {
  return formatInDisplayZone(isoDateTime, 'EEEE', language);
}

/** Short weekday for chart axes: "Tue" / "ثلاثاء". */
export function formatShortWeekday(isoDateTime: string, language: AppLanguage): string {
  return formatInDisplayZone(isoDateTime, 'EEE', language);
}

/** Day of the month for chart axes: "28". */
export function formatDayOfMonth(isoDateTime: string, language: AppLanguage): string {
  return formatInDisplayZone(isoDateTime, 'd', language);
}
