'use client';

import { useCallback, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { toast } from 'sonner';
import { IconAdjustments, IconInfoCircle, IconRefresh } from '@tabler/icons-react';
import api from '@/lib/api';
import { errorMessage } from '@/components/prospects/utils';
import {
  CONNECTION_GROUP_LABEL,
  METRIC_ORDER,
  NON_CONNECTION_GROUP_LABEL,
  formatResetAt,
  formatUsage,
  hourLabel,
  statusChipClass,
  statusLabel,
  usagePercent,
  type LinkedInLimitSettings,
  type LinkedInMetricSpec,
  type LinkedInUsageMatrix,
  type LinkedInUsageMetric,
  type LinkedInUsageRow,
  type LinkedInUsageSettingsResponse,
} from '@/lib/linkedin-usage';
import { SettingsCard, SettingsField, settingsBtnPrimary, settingsBtnSecondary, settingsInputClass, settingsSelectClass } from './primitives';
import { UsageTooltip } from './UsageTooltip';
import { cn } from '@/lib/utils';

const REFRESH_MS = 60_000;

async function fetchUsageSnapshot(): Promise<{ meta: LinkedInUsageSettingsResponse; matrix: LinkedInUsageMatrix }> {
  const [settingsRes, matrixRes] = await Promise.all([
    api.get('/api/linkedin-usage/settings'),
    api.get('/api/linkedin-usage/matrix'),
  ]);
  return {
    meta: settingsRes.data?.data as LinkedInUsageSettingsResponse,
    matrix: matrixRes.data?.data as LinkedInUsageMatrix,
  };
}

const GROUPS: Array<{ scope: 'connection' | 'non_connection'; title: string; description: string }> = [
  {
    scope: 'connection',
    title: CONNECTION_GROUP_LABEL,
    description: 'People already connected to you. Warmer relationships get higher caps.',
  },
  {
    scope: 'non_connection',
    title: NON_CONNECTION_GROUP_LABEL,
    description: 'Everyone else: invitations, profile views, contact lookups, and searches. Stricter caps, paced across the day.',
  },
];

export function LinkedInUsageCard() {
  const [matrix, setMatrix] = useState<LinkedInUsageMatrix | null>(null);
  const [meta, setMeta] = useState<LinkedInUsageSettingsResponse | null>(null);
  const [draft, setDraft] = useState<LinkedInLimitSettings | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const applySnapshot = useCallback((snapshot: { meta: LinkedInUsageSettingsResponse; matrix: LinkedInUsageMatrix }) => {
    setMeta(snapshot.meta);
    setMatrix(snapshot.matrix);
    setDraft((prev) => prev ?? snapshot.meta.settings);
    setLoadError(null);
  }, []);

  const load = useCallback(
    () =>
      fetchUsageSnapshot()
        .then(applySnapshot)
        .catch((err) => setLoadError(errorMessage(err, 'Could not load LinkedIn usage limits.')))
        .finally(() => setLoading(false)),
    [applySnapshot],
  );

  // Initial load and periodic refresh. Cancelled on unmount so late responses never touch state.
  useEffect(() => {
    let cancelled = false;
    const refresh = () =>
      fetchUsageSnapshot()
        .then((snapshot) => {
          if (!cancelled) applySnapshot(snapshot);
        })
        .catch((err) => {
          if (!cancelled) setLoadError(errorMessage(err, 'Could not load LinkedIn usage limits.'));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    void refresh();
    const id = window.setInterval(() => void refresh(), REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [applySnapshot]);

  const specByMetric = useMemo(() => {
    const map = new Map<LinkedInUsageMetric, LinkedInMetricSpec>();
    for (const spec of meta?.specs ?? []) map.set(spec.metric, spec);
    return map;
  }, [meta]);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const payload = {
        plan: draft.plan,
        preset: draft.preset,
        sendWindow: draft.sendWindow,
        weekendFactor: draft.weekendFactor,
        // Only custom mode sends overrides. Presets are expanded by the server.
        ...(draft.preset === 'custom' ? { overrides: draft.overrides } : {}),
      };
      const res = await api.patch('/api/linkedin-usage/settings', payload);
      const saved = res.data?.data?.settings as LinkedInLimitSettings;
      setDraft(saved);
      setMeta((prev) => (prev ? { ...prev, settings: saved } : prev));
      toast.success('LinkedIn limits saved.');
      setEditing(false);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save LinkedIn limits.'));
    } finally {
      setSaving(false);
    }
  };

  const validationErrors = useMemo(() => {
    if (!draft || draft.preset !== 'custom') return [] as string[];
    const errors: string[] = [];
    for (const [metric, value] of Object.entries(draft.overrides) as Array<[LinkedInUsageMetric, { daily?: number; weekly?: number }]>) {
      const spec = specByMetric.get(metric);
      if (!spec) continue;
      for (const field of ['daily', 'weekly'] as const) {
        const v = value[field];
        if (v === undefined) continue;
        const bound = spec[field];
        if (!bound) continue;
        if (!Number.isInteger(v) || v < 0 || v > bound.ceiling) {
          errors.push(`${spec.label} (${field}) must be a whole number from 0 to ${bound.ceiling}.`);
        }
      }
    }
    if (draft.sendWindow.end <= draft.sendWindow.start) errors.push('Send window end must be after its start.');
    if (!(draft.weekendFactor > 0 && draft.weekendFactor <= 1)) errors.push('Weekend factor must be above 0 and at most 1.');
    return errors;
  }, [draft, specByMetric]);

  if (loading && !matrix) {
    return (
      <SettingsCard icon={IconAdjustments} title="LinkedIn usage limits" description="Loading today's limits…">
        <div className="h-24 animate-pulse rounded-xl bg-settings-canvas" />
      </SettingsCard>
    );
  }

  if (!matrix || !meta || !draft) {
    return (
      <SettingsCard icon={IconAdjustments} title="LinkedIn usage limits">
        <p className="text-sm text-settings-muted">{loadError ?? 'Could not load LinkedIn usage limits.'}</p>
      </SettingsCard>
    );
  }

  const acceptancePct =
    matrix.acceptance.sent > 0 ? Math.round((matrix.acceptance.accepted / matrix.acceptance.sent) * 100) : null;

  return (
    <SettingsCard
      icon={IconAdjustments}
      title="LinkedIn usage limits"
      description={`Human-paced caps for ${matrix.date} (${matrix.timezone}). Hover a status to see why an action is blocked and when it resumes.`}
      actions={
        <>
          <button type="button" onClick={() => void load()} className={settingsBtnSecondary} aria-label="Refresh usage">
            <IconRefresh className="h-4 w-4" stroke={1.75} />
            Refresh
          </button>
          {editing ? (
            <>
              <button type="button" onClick={() => { setDraft(meta.settings); setEditing(false); }} className={settingsBtnSecondary} disabled={saving}>
                Cancel
              </button>
              <button type="button" onClick={() => void save()} className={settingsBtnPrimary} disabled={saving || validationErrors.length > 0}>
                {saving ? 'Saving…' : 'Save limits'}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setEditing(true)} className={settingsBtnSecondary}>
              Edit limits
            </button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2 text-xs text-settings-muted">
          <Chip>Plan: <strong className="text-settings-ink">{matrix.plan === 'premium' ? 'Premium' : 'Free'}</strong></Chip>
          <Chip>Preset: <strong className="text-settings-ink capitalize">{matrix.preset}</strong></Chip>
          <Chip>Warm-up week {matrix.warmupWeek + 1}</Chip>
          <Chip>
            Send window {hourLabel(matrix.sendWindow.start)} to {hourLabel(matrix.sendWindow.end)}:{' '}
            <strong className={matrix.inSendWindow ? 'text-emerald-700' : 'text-amber-700'}>
              {matrix.inSendWindow ? 'open now' : 'closed now'}
            </strong>
          </Chip>
          {matrix.weekend ? <Chip>Weekend: daily caps reduced</Chip> : null}
          <Chip>
            {acceptancePct === null
              ? 'Invite acceptance: no sample yet'
              : `Invite acceptance: ${acceptancePct}% (${matrix.acceptance.accepted} of ${matrix.acceptance.sent}, approximate)`}
          </Chip>
        </div>

        {loadError ? <p className="text-xs text-rose-600">{loadError}</p> : null}

        {GROUPS.map((group) => {
          const rows = METRIC_ORDER.map((m) => matrix.metrics[m]).filter(
            (row): row is LinkedInUsageRow => Boolean(row) && row.scope === group.scope,
          );
          return (
            <div key={group.scope} className="overflow-x-auto rounded-xl border border-settings-line">
              <table className="w-full min-w-[720px] text-left text-sm">
                <caption className="border-b border-settings-line bg-settings-soft/40 px-4 py-3 text-left">
                  <span className="block text-sm font-semibold text-settings-ink">{group.title}</span>
                  <span className="block text-xs font-normal text-settings-muted">{group.description}</span>
                </caption>
                <thead className="text-[11px] uppercase tracking-[0.08em] text-settings-muted">
                  <tr>
                    <th scope="col" className="px-4 py-2 font-semibold">Action</th>
                    <th scope="col" className="px-4 py-2 font-semibold">Today</th>
                    <th scope="col" className="px-4 py-2 font-semibold">This week</th>
                    <th scope="col" className="px-4 py-2 font-semibold">This month</th>
                    <th scope="col" className="px-4 py-2 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-2 font-semibold">Resets</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-settings-line">
                  {rows.map((row) => (
                    <UsageRow key={row.metric} row={row} spec={specByMetric.get(row.metric)} timezone={matrix.timezone} />
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}

        {editing ? (
          <SettingsEditor
            draft={draft}
            setDraft={setDraft}
            specs={meta.specs}
            errors={validationErrors}
          />
        ) : (
          <p className="flex items-start gap-2 text-xs leading-5 text-settings-muted">
            <IconInfoCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" stroke={1.75} />
            These are GrowSeeker&apos;s pacing defaults, not LinkedIn-published limits. LinkedIn&apos;s own thresholds vary by account, so keep
            these conservative.
          </p>
        )}
      </div>
    </SettingsCard>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-settings-canvas px-2.5 py-1 ring-1 ring-settings-line">{children}</span>;
}

function UsageBar({ used, limit, status }: { used: number; limit: number | null; status: LinkedInUsageRow['status'] }) {
  const pct = usagePercent(used, limit);
  const color =
    status === 'reached' ? 'bg-rose-500' : status === 'paused' ? 'bg-violet-500' : status === 'near' ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-settings-line" aria-hidden="true">
      <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

function UsageRow({
  row,
  spec,
  timezone,
}: {
  row: LinkedInUsageRow;
  spec: LinkedInMetricSpec | undefined;
  timezone: string;
}) {
  const dailyTracked = Boolean(spec?.daily);
  const weeklyTracked = Boolean(spec?.weekly);
  const monthlyTracked = Boolean(spec?.monthly);
  const resetAt = dailyTracked ? row.dailyResetAt : weeklyTracked ? row.weeklyResetAt : row.monthlyResetAt;
  const resetWord = dailyTracked ? 'Midnight' : weeklyTracked ? 'Monday' : 'Day 1 of month';

  const tooltip = (
    <span className="block space-y-1">
      <span className="block font-semibold">{row.label}: {statusLabel(row.status)}</span>
      <span className="block">{row.reason}</span>
      {row.pausedUntil ? <span className="block">Paused until {formatResetAt(row.pausedUntil, timezone)}.</span> : null}
      {row.nextAllowedAt ? <span className="block">Next allowed at {formatResetAt(row.nextAllowedAt, timezone)} (pacing gap).</span> : null}
    </span>
  );

  return (
    <tr className="align-top">
      <th scope="row" className="px-4 py-3 font-medium text-settings-ink">
        {row.label}
        {spec?.ramp ? <span className="mt-0.5 block text-[11px] font-normal text-settings-faint">Warm-up ramp applies</span> : null}
      </th>
      <td className="px-4 py-3 tabular-nums text-settings-ink">
        {formatUsage(row.todayUsed, row.dailyLimit, dailyTracked)}
        {dailyTracked ? <UsageBar used={row.todayUsed} limit={row.dailyLimit} status={row.status} /> : null}
      </td>
      <td className="px-4 py-3 tabular-nums text-settings-ink">
        {formatUsage(row.weekUsed, row.weeklyLimit, weeklyTracked)}
        {weeklyTracked ? <UsageBar used={row.weekUsed} limit={row.weeklyLimit} status={row.status} /> : null}
      </td>
      <td className="px-4 py-3 tabular-nums text-settings-ink">
        {formatUsage(row.monthUsed, row.monthlyLimit, monthlyTracked)}
        {monthlyTracked ? <UsageBar used={row.monthUsed} limit={row.monthlyLimit} status={row.status} /> : null}
      </td>
      <td className="px-4 py-3">
        <UsageTooltip content={tooltip} bubbleClassName="w-80">
          <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1', statusChipClass(row.status))}>
            {statusLabel(row.status)}
          </span>
        </UsageTooltip>
      </td>
      <td className="px-4 py-3 text-xs text-settings-muted">
        {resetAt ? (
          <>
            {resetWord}
            <span className="block">{formatResetAt(resetAt, timezone)}</span>
          </>
        ) : (
          '—'
        )}
      </td>
    </tr>
  );
}

function SettingsEditor({
  draft,
  setDraft,
  specs,
  errors,
}: {
  draft: LinkedInLimitSettings;
  setDraft: Dispatch<SetStateAction<LinkedInLimitSettings | null>>;
  specs: LinkedInMetricSpec[];
  errors: string[];
}) {
  const setOverride = (metric: LinkedInUsageMetric, field: 'daily' | 'weekly', raw: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const overrides = { ...prev.overrides };
      const current: { daily?: number; weekly?: number } = { ...(overrides[metric] ?? {}) };
      const trimmed = raw.trim();
      if (trimmed === '') delete current[field];
      else current[field] = Number(trimmed);
      if (current.daily === undefined && current.weekly === undefined) delete overrides[metric];
      else overrides[metric] = current;
      return { ...prev, overrides };
    });
  };

  const limited = specs.filter((s) => s.daily || s.weekly);

  return (
    <div className="space-y-5 rounded-xl bg-settings-canvas p-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SettingsField label="Plan" htmlFor="li-plan" hint="Free caps personalized notes at 5 a month.">
          <select
            id="li-plan"
            className={settingsSelectClass}
            value={draft.plan}
            onChange={(e) => setDraft((prev) => (prev ? { ...prev, plan: e.target.value as 'free' | 'premium' } : prev))}
          >
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
        </SettingsField>
        <SettingsField label="Preset" htmlFor="li-preset" hint="Standard uses the ceilings. Custom lets you set each limit.">
          <select
            id="li-preset"
            className={settingsSelectClass}
            value={draft.preset}
            onChange={(e) =>
              setDraft((prev) => (prev ? { ...prev, preset: e.target.value as LinkedInLimitSettings['preset'] } : prev))
            }
          >
            <option value="conservative">Conservative (defaults)</option>
            <option value="standard">Standard (ceilings)</option>
            <option value="custom">Custom</option>
          </select>
        </SettingsField>
        <SettingsField label="Send window" htmlFor="li-start" hint="Invites and messages go out only inside this window.">
          <div className="flex items-center gap-2">
            <select
              id="li-start"
              aria-label="Send window start hour"
              className={settingsSelectClass}
              value={draft.sendWindow.start}
              onChange={(e) =>
                setDraft((prev) => (prev ? { ...prev, sendWindow: { ...prev.sendWindow, start: Number(e.target.value) } } : prev))
              }
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>{hourLabel(h)}</option>
              ))}
            </select>
            <span className="text-xs text-settings-muted">to</span>
            <select
              aria-label="Send window end hour"
              className={settingsSelectClass}
              value={draft.sendWindow.end}
              onChange={(e) =>
                setDraft((prev) => (prev ? { ...prev, sendWindow: { ...prev.sendWindow, end: Number(e.target.value) } } : prev))
              }
            >
              {Array.from({ length: 24 }, (_, h) => h + 1).map((h) => (
                <option key={h} value={h}>{hourLabel(h)}</option>
              ))}
            </select>
          </div>
        </SettingsField>
        <SettingsField label="Weekend factor" htmlFor="li-weekend" hint="Multiplies daily caps on Saturday and Sunday.">
          <input
            id="li-weekend"
            type="number"
            min={0.1}
            max={1}
            step={0.1}
            className={settingsInputClass}
            value={draft.weekendFactor}
            onChange={(e) =>
              setDraft((prev) => (prev ? { ...prev, weekendFactor: Number(e.target.value) } : prev))
            }
          />
        </SettingsField>
      </div>

      {draft.preset === 'custom' ? (
        <div className="overflow-x-auto rounded-xl border border-settings-line bg-settings-surface">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="border-b border-settings-line px-4 py-3 text-left text-xs text-settings-muted">
              Per-action limits. Leave a box empty to use the default. Each value is capped at its ceiling.
            </caption>
            <thead className="text-[11px] uppercase tracking-[0.08em] text-settings-muted">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">Action</th>
                <th scope="col" className="px-4 py-2 font-semibold">Daily</th>
                <th scope="col" className="px-4 py-2 font-semibold">Weekly</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-settings-line">
              {limited.map((spec) => {
                const value = draft.overrides[spec.metric] ?? {};
                return (
                  <tr key={spec.metric}>
                    <th scope="row" className="px-4 py-2 font-medium text-settings-ink">{spec.label}</th>
                    <td className="px-4 py-2">
                      {spec.daily ? (
                        <OverrideInput
                          label={`${spec.label} daily limit`}
                          value={value.daily}
                          placeholder={String(spec.daily.default)}
                          ceiling={spec.daily.ceiling}
                          onChange={(raw) => setOverride(spec.metric, 'daily', raw)}
                        />
                      ) : (
                        <span className="text-settings-faint">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {spec.weekly ? (
                        <OverrideInput
                          label={`${spec.label} weekly limit`}
                          value={value.weekly}
                          placeholder={String(spec.weekly.default)}
                          ceiling={spec.weekly.ceiling}
                          onChange={(raw) => setOverride(spec.metric, 'weekly', raw)}
                        />
                      ) : (
                        <span className="text-settings-faint">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {errors.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-xs text-rose-600" role="alert">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function OverrideInput({
  label,
  value,
  placeholder,
  ceiling,
  onChange,
}: {
  label: string;
  value: number | undefined;
  placeholder: string;
  ceiling: number;
  onChange: (raw: string) => void;
}) {
  const invalid = value !== undefined && (!Number.isInteger(value) || value < 0 || value > ceiling);
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        aria-label={label}
        aria-invalid={invalid}
        min={0}
        max={ceiling}
        step={1}
        placeholder={placeholder}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className={cn(settingsInputClass, 'h-9 w-24', invalid && 'border-rose-400 focus:border-rose-400')}
      />
      <span className="text-[11px] text-settings-faint">max {ceiling}</span>
    </div>
  );
}
