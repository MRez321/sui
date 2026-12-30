// @license SPDX-License-Identifier: Apache-2.0
//
// UI-only user preference for date/time display. Persisted in localStorage,
// never sent to the API, never stored in the database.

export type DateLocale = 'utc' | 'persian';

const KEY = 'ts:dateLocale';

export function loadDateLocale(): DateLocale {
  if (typeof localStorage === 'undefined') return 'persian';
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'utc' || v === 'persian') return v;
  } catch {
    // localStorage may be disabled/quota-exceeded; treat as absent.
  }
  return 'persian';
}

let current: DateLocale = loadDateLocale();

export function getDateLocale(): DateLocale {
  return current;
}

export function setDateLocale(value: DateLocale): void {
  current = value;
  try {
    if (value === 'utc') {
      localStorage.removeItem(KEY);
    } else {
      localStorage.setItem(KEY, value);
    }
  } catch {
    // localStorage may be disabled/quota-exceeded; keep in-memory value only.
  }
}
