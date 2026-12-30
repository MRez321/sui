// @license SPDX-License-Identifier: Apache-2.0
//
// UI-only Persian (Asia/Tehran) date/time formatting.
// Pure functions over the browser's built-in Intl API. Zero dependencies,
// zero backend/database touch, no bundle cost for ICU data.

const TEHRAN = 'Asia/Tehran';

// Persian (Solar Hijri / Jalali) calendar + Persian numerals, Tehran time zone.
const PERSIAN_LOCALE = 'fa-IR-u-ca-persian-nu-latn';

// Gregorian calendar rendered in the Tehran time zone (fallback / alternate view).
const TEHRAN_ZONED_LOCALE = 'en-GB';

const dateTimeOptions: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
  timeZone: TEHRAN,
};

const dateOptions: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: TEHRAN,
};

let dateTimeFormat: Intl.DateTimeFormat | null = null;
let dateFormat: Intl.DateTimeFormat | null = null;
let tehranZonedFormat: Intl.DateTimeFormat | null = null;

function getDateTimeFormat(): Intl.DateTimeFormat {
  if (!dateTimeFormat) {
    dateTimeFormat = new Intl.DateTimeFormat(PERSIAN_LOCALE, dateTimeOptions);
  }
  return dateTimeFormat;
}

function getTehranZonedFormat(): Intl.DateTimeFormat {
  if (!tehranZonedFormat) {
    tehranZonedFormat = new Intl.DateTimeFormat(TEHRAN_ZONED_LOCALE, {
      ...dateTimeOptions,
      timeZone: TEHRAN,
    });
  }
  return tehranZonedFormat;
}

/** True when the runtime ships Persian calendar data (virtually all modern browsers). */
export function supportsPersianCalendar(): boolean {
  try {
    new Intl.DateTimeFormat(PERSIAN_LOCALE, dateOptions);
    return true;
  } catch {
    return false;
  }
}

/**
 * Format an ISO timestamp as a Persian calendar date/time in Asia/Tehran.
 * Returns '—' for empty input and echoes the raw string for unparseable input,
 * mirroring formatUtc's null/NaN contract.
 */
export function toPersianDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  if (!supportsPersianCalendar()) {
    return toTehranZoned(iso);
  }
  return getDateTimeFormat().format(date);
}

/** Gregorian date/time rendered in the Asia/Tehran time zone. */
export function toTehranZoned(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return getTehranZonedFormat().format(date);
}
