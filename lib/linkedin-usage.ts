/**
 * Types and display helpers for the LinkedIn usage ledger (mirrors backend linkedin-usage.service.ts).
 * The server computes every limit. The UI only displays them and never hardcodes a cap.
 */

export type LinkedInUsageMetric =
  | 'connection_messages'
  | 'connection_profile_views'
  | 'connection_contact_lookups'
  | 'invitations'
  | 'personalized_notes'
  | 'non_connection_profile_views'
  | 'non_connection_contact_lookups'
  | 'people_search_pages';

export type LinkedInUsageStatus = 'ok' | 'near' | 'reached' | 'paused' | 'off';

export interface LinkedInUsageRow {
  metric: LinkedInUsageMetric;
  scope: 'connection' | 'non_connection';
  label: string;
  todayUsed: number;
  dailyLimit: number | null;
  dailyResetAt: string | null;
  weekUsed: number;
  weeklyLimit: number | null;
  weeklyResetAt: string | null;
  monthUsed: number;
  monthlyLimit: number | null;
  monthlyResetAt: string | null;
  status: LinkedInUsageStatus;
  reason: string;
  pausedUntil: string | null;
  nextAllowedAt: string | null;
}

export interface LinkedInUsageMatrix {
  date: string;
  timezone: string;
  warmupWeek: number;
  plan: 'free' | 'premium';
  preset: 'conservative' | 'standard' | 'custom';
  weekend: boolean;
  inSendWindow: boolean;
  sendWindow: { start: number; end: number };
  startedOn: string | null;
  acceptance: { sent: number; accepted: number; factor: number };
  metrics: Record<LinkedInUsageMetric, LinkedInUsageRow>;
}

export interface LinkedInMetricSpec {
  metric: LinkedInUsageMetric;
  scope: 'connection' | 'non_connection';
  label: string;
  daily: { default: number; ceiling: number } | null;
  weekly: { default: number; ceiling: number } | null;
  monthly: { free: number | null; premium: number | null } | null;
  ramp: boolean;
  minGapSeconds: number;
}

export interface LinkedInLimitSettings {
  plan: 'free' | 'premium';
  preset: 'conservative' | 'standard' | 'custom';
  overrides: Partial<Record<LinkedInUsageMetric, { daily?: number; weekly?: number }>>;
  sendWindow: { start: number; end: number };
  weekendFactor: number;
}

export interface LinkedInUsageSettingsResponse {
  settings: LinkedInLimitSettings;
  specs: LinkedInMetricSpec[];
}

export const CONNECTION_GROUP_LABEL = '1st-degree connections';
export const NON_CONNECTION_GROUP_LABEL = 'Non-connections';

/** Display order inside each group. Matches the order a human would reason about it. */
export const METRIC_ORDER: LinkedInUsageMetric[] = [
  'connection_messages',
  'connection_profile_views',
  'connection_contact_lookups',
  'invitations',
  'personalized_notes',
  'non_connection_profile_views',
  'non_connection_contact_lookups',
  'people_search_pages',
];

export function statusChipClass(status: LinkedInUsageStatus): string {
  switch (status) {
    case 'ok':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'near':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'reached':
      return 'bg-rose-50 text-rose-700 ring-rose-200';
    case 'paused':
      return 'bg-violet-50 text-violet-700 ring-violet-200';
    case 'off':
      return 'bg-slate-100 text-slate-600 ring-slate-200';
  }
}

export function statusLabel(status: LinkedInUsageStatus): string {
  switch (status) {
    case 'ok':
      return 'OK';
    case 'near':
      return 'Near limit';
    case 'reached':
      return 'Limit reached';
    case 'paused':
      return 'Paused';
    case 'off':
      return 'Off';
  }
}

/** Format a reset instant in the workspace timezone, e.g. "Mon, Dec 1, 12:00 AM". */
export function formatResetAt(iso: string | null, timezone: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return date.toLocaleString('en-US', {
      timeZone: timezone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return date.toLocaleString();
  }
}

/** "used / limit" with ∞ for unlimited and — when the metric doesn't track that window. */
export function formatUsage(used: number, limit: number | null, tracked: boolean): string {
  if (!tracked) return '—';
  if (limit === null) return `${used} / ∞`;
  return `${used} / ${limit}`;
}

export function usagePercent(used: number, limit: number | null): number {
  if (limit === null || limit <= 0) return 0;
  return Math.min(100, Math.round((used / limit) * 100));
}

export function hourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h < 12 ? 'AM' : 'PM';
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${suffix}`;
}
