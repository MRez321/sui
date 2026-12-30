import { getDateLocale } from './dateLocale';
import { toPersianDateTime, toTehranZoned } from './persianDate';

export function formatUtc(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, 'Z');
}

/**
 * Single formatting seam for every date/time shown in the UI.
 * Respects the user's date locale preference (utc | persian), persisted in
 * localStorage. UI only — never touches the API or database.
 */
export function formatDate(iso?: string | null): string {
  const locale = getDateLocale();
  if (locale === 'persian') {
    return toPersianDateTime(iso);
  }
  return formatUtc(iso);
}

/** Gregorian date/time rendered in the Asia/Tehran time zone. */
export function formatTehran(iso?: string | null): string {
  return toTehranZoned(iso);
}

/** Persian calendar date/time rendered in Asia/Tehran. */
export function formatPersian(iso?: string | null): string {
  return toPersianDateTime(iso);
}

export function formatRelativeAge(iso?: string | null, nowMs = Date.now()): string {
  if (!iso) return 'never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  const diffSec = Math.max(0, Math.floor((nowMs - date.getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 48) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

export function formatDurationSeconds(seconds?: number | null): string {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return '—';
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatScore(score?: number | null): string {
  if (score === null || score === undefined || Number.isNaN(score)) return '—';
  return String(Math.round(score));
}

export function formatConfidence(confidence?: number | null): string {
  if (confidence === null || confidence === undefined || Number.isNaN(confidence)) return '—';
  return `${Math.round(confidence * 100)}%`;
}

export function getScoreTone(score?: number | null): 'critical' | 'high' | 'medium' | 'low' {
  const n = Number(score ?? 0);
  if (n >= 600) return 'critical';
  if (n >= 300) return 'high';
  if (n >= 150) return 'medium';
  return 'low';
}

export function getSemanticTone(value?: string | null): 'ok' | 'warn' | 'danger' | 'neutral' {
  const v = String(value || '').toLowerCase();
  if (['ok', 'healthy', 'active', 'ready', 'approved', 'executed', 'low', 'true_positive', 'benign'].includes(v)) {
    return 'ok';
  }
  if (['warning', 'warn', 'stale', 'draft', 'staged', 'pending', 'queued', 'medium', 'needs_investigation', 'insufficient', 'investigating', 'rollback_pending'].includes(v)) {
    return 'warn';
  }
  if (['error', 'critical', 'high', 'open', 'failed', 'rejected', 'nxdomain', 'servfail', 'refused', 'revoked', 'false_positive'].includes(v)) {
    return 'danger';
  }
  return 'neutral';
}

export function truncateMiddle(value?: string | null, start = 10, end = 6): string {
  if (!value) return '—';
  const s = String(value);
  if (s.length <= start + end + 3) return s;
  return `${s.slice(0, start)}…${s.slice(-end)}`;
}

export function formatLabel(value?: string | null): string {
  if (!value) return '—';
  return String(value).replace(/_/g, ' ');
}

export function toIsoInputValue(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 16);
}

export function fromDatetimeLocal(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value.endsWith('Z') ? value : `${value}:00Z`);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

export function triggerFileDownload(content: string, filename: string, mimeType = 'text/csv;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Start and end of "today" in the Asia/Tehran time zone, as ISO strings.
 * UI-only helper used to scope /api/v1/events/count to the current Tehran day.
 * Safe to call anywhere — falls back to the local day if Intl zone data is absent.
 */
export function tehranTodayRange(): { from: string; to: string } {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'shortOffset',
  });
  const parts = formatter.formatToParts(now);
  const part = (name: string): string => parts.find((p) => p.type === name)?.value ?? '';
  const year = part('year');
  const month = part('month');
  const day = part('day');
  const offset = part('timeZoneName') || '+03:30';
  const from = `${year}-${month}-${day}T00:00:00${offset}`;
  const to = `${year}-${month}-${day}T23:59:59${offset}`;
  return { from, to };
}
