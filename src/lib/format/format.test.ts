import { describe, expect, it } from '@jest/globals';

import {
  formatClockTime,
  formatHour,
  formatShortWeekday,
  formatTimeAgo,
  formatWeekday,
} from './format-date';
import { formatPercent, formatWholeNumber } from './format-number';

// 11:55 UTC is 14:55 in Amman (UTC+3).
const FIVE_MINUTES_EARLIER = '2026-11-28T11:55:00.000Z';
const NOW = new Date('2026-11-28T12:00:00.000Z');

describe('formatWholeNumber', () => {
  it('uses Western digits with thousands separators', () => {
    expect(formatWholeNumber(1440)).toBe('1,440');
    expect(formatWholeNumber(800)).toBe('800');
  });
});

describe('formatPercent', () => {
  it('keeps the number and % together so Arabic text shows "15%", not "%15"', () => {
    expect(formatPercent(15)).toBe('\u206615%\u2069');
  });
});

describe('formatTimeAgo', () => {
  it('says how long ago in each language, with Western digits', () => {
    expect(formatTimeAgo(FIVE_MINUTES_EARLIER, NOW, 'en')).toBe('5 minutes ago');
    expect(formatTimeAgo(FIVE_MINUTES_EARLIER, NOW, 'ar')).toBe('منذ 5 دقائق');
  });
});

describe('formatClockTime', () => {
  it('shows the time in Amman, not UTC', () => {
    expect(formatClockTime(FIVE_MINUTES_EARLIER, 'en')).toBe('2:55 PM');
    expect(formatClockTime(FIVE_MINUTES_EARLIER, 'ar')).toBe('2:55 م');
  });
});

describe('weekday and hour labels', () => {
  it('names the day and hour in the app language', () => {
    expect(formatWeekday(FIVE_MINUTES_EARLIER, 'en')).toBe('Saturday');
    expect(formatWeekday(FIVE_MINUTES_EARLIER, 'ar')).toBe('السبت');
    expect(formatShortWeekday(FIVE_MINUTES_EARLIER, 'en')).toBe('Sat');
    expect(formatHour(FIVE_MINUTES_EARLIER, 'en')).toBe('2 PM');
  });
});
