'use client';
import {usePro} from '@/components/billing/PlanAccess';

import { useCallback, useEffect, useMemo, useState, useReducer, useRef } from 'react';
import Link from 'next/link';
import {
  IconUsers,
  IconBrandLinkedin,
  IconBuilding,
  IconDownload,
  IconLoader2,
  IconMail,
  IconPhone,
  IconPlayerStop,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconWorld,
} from '@tabler/icons-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { downloadExportBlob, exportErrorMessage } from '@/lib/download-export';
import {
  getLinkedInContactInfoSyncProgress,
  requestLinkedInConnectionsSync,
  stopLinkedInContactInfoSync,
  type ContactInfoSyncProgress,
} from '@/lib/linkedin-connections-sync';
import { CreateListDialog } from '@/components/prospects/CreateListDialog';
import { errorMessage } from '@/components/prospects/utils';
import { UsageTooltip } from '@/components/settings/UsageTooltip';
import type { LeadList } from '@/components/leads/types';
import type { LinkedInUsageMatrix } from '@/lib/linkedin-usage';

type ContactFilter = 'all' | 'has_email' | 'missing_email' | 'has_phone' | 'not_fetched';

type ConnectionRow = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  fullName: string;
  headline: string | null;
  linkedinUrl: string;
  connectedOnDate: string | null;
  email: string | null;
  phone: string | null;
  websites: string[];
  twitterHandle: string | null;
  birthday: string | null;
  address: string | null;
  companyName: string | null;
  companyWebsite: string | null;
  companyLinkedinUrl: string | null;
  currentTitle: string | null;
  location: string | null;
  industry: string | null;
  contactInfoFetchedAt: string | null;
  contactInfoStatus: string | null;
  lastSeenAt: string;
};

type SyncStatus = {
  has_cursor: boolean;
  connectionCount: number;
  withEmailCount: number;
  withPhoneCount: number;
  withCompanyCount?: number;
  contactInfoFetchedCount: number;
  contactInfoPendingCount: number;
  last_sync: {
    id: string;
    mode: string;
    status: string;
    batchCount: number;
    parsedCount: number;
    syncedCount: number;
    totalCount: number | null;
    headlineFilter: string | null;
    error: string | null;
    updatedAt: string;
    lastSyncedAt: string | null;
  } | null;
};

export function LinkedInConnectionsPanel() {
 const pro=usePro();
  const [rows, setRows] = useState<ConnectionRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [headline, setHeadline] = useState('');
  const [appliedHeadline, setAppliedHeadline] = useState('');
  const [contactFilter, setContactFilter] = useState<ContactFilter>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [lists, setLists] = useState<LeadList[]>([]);
  const [listId, setListId] = useState('');
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [contactProgress, setContactProgress] = useState<ContactInfoSyncProgress | null>(null);
  // Server-side usage ledger: the source of truth for today's contact-lookup limit.
  const [usage, setUsage] = useState<LinkedInUsageMatrix | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const limit = 100;

  const [refreshKey, refresh] = useReducer((n: number) => n + 1, 0);
  const [loadError, setLoadError] = useState(false);
  const filterKey = JSON.stringify([page, appliedQuery, appliedHeadline, contactFilter]);
  const [loadedKey, setLoadedKey] = useState('');
  const pendingRequests = useRef(new Set<AbortController>());
  const waitingForRows = loading || loadedKey !== filterKey;
  useEffect(() => {
    const request = new AbortController();
    const pending = pendingRequests.current;
    pending.add(request);
    api
      .get('/api/linkedin-connections/sync-status', { signal: request.signal })
      .then((res) => {
        if (!request.signal.aborted) setSyncStatus(res.data.data ?? null);
      })
      .catch(() => {
        /* Retain the last known sync state during network interruptions. */
      })
      .finally(() => pending.delete(request));
    return () => {
      pending.delete(request);
      request.abort();
    };
  }, [refreshKey]);

  useEffect(() => {
    const request = new AbortController();
    const pending = pendingRequests.current;
    pending.add(request);
    api
      .get('/api/linkedin-connections', {
        signal: request.signal,
        params: {
          page,
          limit,
          q: appliedQuery || undefined,
          headline: appliedHeadline || undefined,
          contactFilter: contactFilter !== 'all' ? contactFilter : undefined,
        },
      })
      .then((res) => {
        if (request.signal.aborted) return;
        const data = res.data.data;
        setRows(data?.items ?? []);
        setTotal(data?.total ?? 0);
        setLoadError(false);
      })
      .catch((err) => {
        if (request.signal.aborted) return;
        setLoadError(true);
        toast.error(errorMessage(err, 'Failed to load LinkedIn connections.'));
      })
      .finally(() => {
        if (!request.signal.aborted) setLoadedKey(filterKey);
      })
      .finally(() => pending.delete(request));
    return () => {
      pending.delete(request);
      request.abort();
    };
  }, [page, appliedQuery, appliedHeadline, contactFilter, filterKey, refreshKey]);

  const fetchLists = useCallback(
    (signal?: AbortSignal) =>
      api
        .get('/api/lists', { signal })
        .then((res) => {
          if (signal?.aborted) return;
          const data = (res.data.data ?? []) as LeadList[];
          setLists(data);
          setListId((current) => current || data[0]?.id || '');
        })
        .catch(() => {
          /* Lists are optional for browsing connections. */
        }),
    [],
  );

  useEffect(() => {
    const request = new AbortController();
    void fetchLists(request.signal);
    void getLinkedInContactInfoSyncProgress().then((p) => {
      if (p && !request.signal.aborted) setContactProgress(p);
    });
    return () => request.abort();
  }, [fetchLists]);

  useEffect(() => {
    // Poll live enrichment & sync status every 5s so state transitions (sync -> enriching -> break -> daily limit) show immediately.
    const timer = window.setInterval(() => {
      void getLinkedInContactInfoSyncProgress().then((p) => {
        if (p) setContactProgress(p);
      });
      if (
        !pendingRequests.current.size &&
        (syncing || syncStatus?.last_sync?.status === 'running' || contactProgress?.status === 'running')
      ) {
        refresh();
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [syncing, syncStatus?.last_sync?.status, contactProgress?.status]);

  const allSelectedOnPage = useMemo(
    () => rows.length > 0 && rows.every((row) => selected.has(row.id)),
    [rows, selected],
  );

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelectedOnPage) {
        for (const row of rows) next.delete(row.id);
      } else {
        for (const row of rows) next.add(row.id);
      }
      return next;
    });
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllMatching = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/linkedin-connections/ids', {
        params: {
          q: appliedQuery.trim() || undefined,
          headline: appliedHeadline.trim() || undefined,
          contactFilter: contactFilter !== 'all' ? contactFilter : undefined,
        },
      });
      const ids = (res.data.data?.ids ?? []) as string[];
      setSelected(new Set(ids));
      if (ids.length === 0) toast.message('No connections match this filter.');
      else toast.success(`Selected ${ids.length.toLocaleString()} matching connections.`);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to select matching connections.'));
    } finally {
      setLoading(false);
    }
  };

  /** Select every synced connection, ignoring the current filter. */
  const selectEverything = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/linkedin-connections/ids');
      const ids = (res.data.data?.ids ?? []) as string[];
      setSelected(new Set(ids));
      if (ids.length === 0) toast.message('No LinkedIn connections synced yet.');
      else toast.success(`Selected all ${ids.length.toLocaleString()} connections.`);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to select all connections.'));
    } finally {
      setLoading(false);
    }
  };

  const clearMatching = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/linkedin-connections/ids', {
        params: {
          q: appliedQuery.trim() || undefined,
          headline: appliedHeadline.trim() || undefined,
          contactFilter: contactFilter !== 'all' ? contactFilter : undefined,
        },
      });
      const drop = new Set((res.data.data?.ids ?? []) as string[]);
      setSelected((prev) => {
        const next = new Set<string>();
        for (const id of prev) {
          if (!drop.has(id)) next.add(id);
        }
        return next;
      });
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to clear matching connections.'));
    } finally {
      setLoading(false);
    }
  };

  const kickSync = async (opts?: { forceFull?: boolean; headlineFilter?: string }) => {
    setSyncing(true);
    try {
      const result = await requestLinkedInConnectionsSync(opts);
      if (!result.ok) {
        toast.error(result.message ?? 'Could not start connections sync.');
        return;
      }
      if (result.started === false) {
        toast.message(result.message ?? 'Sync already running.');
      } else {
        toast.success(opts?.headlineFilter ? 'Filtered extract started.' : 'Connections sync started.');
      }
    } finally {
      setSyncing(false);
      refresh();
    }
  };

  const handleStopContactInfo = async () => {
    const res = await stopLinkedInContactInfoSync();
    if (res.progress) setContactProgress(res.progress);
    toast.message('Contact & company enrichment stopped.');
    refresh();
  };

  const importSelected = async () => {
    if (!listId) {
      toast.error('Pick a prospect list first.');
      return;
    }
    if (selected.size === 0) {
      toast.error('Select at least one connection.');
      return;
    }
    setImporting(true);
    try {
      const ids = [...selected];
      const CHUNK = 500;
      let attached = 0;
      let created = 0;
      for (let i = 0; i < ids.length; i += CHUNK) {
        const res = await api.post('/api/linkedin-connections/import-to-list', {
          listId,
          connectionIds: ids.slice(i, i + CHUNK),
        });
        const data = res.data.data as { attached: number; created: number };
        attached += data.attached ?? 0;
        created += data.created ?? 0;
      }
      toast.success(`Added ${attached} people to the list${created ? ` (${created} new leads)` : ''}.`);
      setSelected(new Set());
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to add connections to the list.'));
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async (format: 'csv' | 'xlsx') => {
    const connectionIds = [...selected];
    if (connectionIds.length === 0) {
      toast.error('Select at least one connection.');
      return;
    }
    try {
      setExporting(true);
      const res = await api.post(
        '/api/linkedin-connections/export',
        { connectionIds, format },
        { responseType: 'blob' },
      );
      const stamp = new Date().toISOString().slice(0, 10);
      await downloadExportBlob(
        res,
        `growseeker-linkedin-connections-${stamp}.${format === 'xlsx' ? 'xlsx' : 'csv'}`,
      );
      toast.success(
        `Exported ${connectionIds.length.toLocaleString()} connection(s) as ${format.toUpperCase()}.`,
      );
    } catch (err) {
      toast.error(await exportErrorMessage(err, 'Export failed.'));
    } finally {
      setExporting(false);
    }
  };

  const createList = async (input: { name: string; description?: string; outreachMotive?: string }) => {
    setCreating(true);
    try {
      const res = await api.post('/api/lists', {
        name: input.name,
        description: input.description,
        outreachMotive: input.outreachMotive ?? null,
      });
      const created = res.data.data as LeadList;
      toast.success(`List "${created.name}" created.`);
      setCreateOpen(false);
      await fetchLists();
      if (created?.id) setListId(created.id);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to create list.'));
    } finally {
      setCreating(false);
    }
  };

  const lastSync = syncStatus?.last_sync;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (contactProgress?.status !== 'running') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [contactProgress?.status]);

  // Refresh the ledger when a run starts or ends, and whenever progress reports a new usage count.
  useEffect(() => {
    let cancelled = false;
    api
      .get('/api/linkedin-usage/matrix')
      .then((res) => {
        if (!cancelled) setUsage((res.data?.data as LinkedInUsageMatrix) ?? null);
      })
      .catch(() => {
        if (!cancelled) setUsage(null);
      });
    return () => {
      cancelled = true;
    };
  }, [contactProgress?.status, contactProgress?.usedToday]);

  const enrichmentSummary = useMemo(() => {
    const totalConn = syncStatus?.connectionCount ?? 0;
    const fetched = syncStatus?.contactInfoFetchedCount ?? 0;
    const pending = syncStatus?.contactInfoPendingCount ?? 0;
    const coveragePct = totalConn > 0 ? Math.min(100, Math.floor((fetched / totalConn) * 1000) / 10) : 0;
    const lookupRow = usage?.metrics.connection_contact_lookups;
    const dailyLimit = lookupRow?.dailyLimit ?? contactProgress?.dailyLimit ?? 0;
    const usedToday = lookupRow?.todayUsed ?? contactProgress?.usedToday ?? 0;
    const lookupReason = lookupRow?.reason ?? 'Loading today’s contact-lookup usage…';
    const dailyPct = dailyLimit > 0 ? Math.min(100, Math.floor((usedToday / dailyLimit) * 1000) / 10) : 0;

    const rawPhase = contactProgress?.phase ?? contactProgress?.status ?? 'idle';
    const phase = rawPhase === 'completed' && pending === 0 && totalConn > 0 ? 'all_done' : rawPhase;

    const nextInSec = contactProgress?.nextTickAt
      ? Math.max(0, Math.round((Date.parse(contactProgress.nextTickAt) - nowMs) / 1000))
      : null;
    const nextInLabel =
      nextInSec == null
        ? null
        : nextInSec >= 60
          ? `${Math.floor(nextInSec / 60)}m ${nextInSec % 60}s`
          : `${nextInSec}s`;

    let badgeLabel = 'Idle';
    let badgeClass = 'bg-slate-100 text-slate-600 ring-slate-200';
    let detail =
      pending > 0
        ? `${pending.toLocaleString()} profiles queued for contact lookup${dailyLimit > 0 ? ` (up to ${dailyLimit}/day)` : ''}.`
        : totalConn > 0
          ? 'All synced profiles have been checked.'
          : 'Sync your LinkedIn connections to start enriching contact & company details.';

    if (phase === 'enriching') {
      const processed = contactProgress?.processedCount ?? 0;
      const runTotal = contactProgress?.totalCount ?? 0;
      const found = contactProgress?.foundCount ?? 0;
      const cur = contactProgress?.currentName ? ` · Last: ${contactProgress.currentName}` : '';
      if (nextInSec != null && nextInSec > 0 && nextInLabel) {
        badgeLabel = `Next lookup in ${nextInLabel}`;
        badgeClass = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
        detail = `Enriched ${processed}/${runTotal} in this run (${found} found)${cur} · Waiting ${nextInLabel} before next profile`;
      } else {
        badgeLabel = 'Fetching profile';
        badgeClass = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
        detail = `Fetching ${contactProgress?.currentName || 'next profile'} (${processed}/${runTotal} in this run, ${found} found)…`;
      }
    } else if (phase === 'taking_break') {
      badgeLabel = nextInLabel ? `Break · ${nextInLabel}` : 'On a break';
      badgeClass = 'bg-amber-50 text-amber-700 ring-amber-200';
      detail = `Pausing ${nextInLabel ? `for ${nextInLabel} ` : ''}between batches (${contactProgress?.processedCount ?? 0}/${contactProgress?.totalCount ?? 0} done in this run).`;
    } else if (phase === 'waiting_for_sync') {
      badgeLabel = 'Waiting for connections sync';
      badgeClass = 'bg-blue-50 text-blue-700 ring-blue-200';
      detail = 'Waiting for LinkedIn connections paging to finish so requests never run in parallel.';
    } else if (phase === 'waiting_for_campaign') {
      badgeLabel = 'Waiting for campaign';
      badgeClass = 'bg-blue-50 text-blue-700 ring-blue-200';
      detail =
        'Campaign outreach is using LinkedIn right now. Connections sync and contact lookup resume automatically when the campaign is idle and today’s remaining lookup limit is available.';
    } else if (phase === 'daily_limit_reached') {
      badgeLabel = `Daily limit reached (${usedToday}/${dailyLimit})`;
      badgeClass = 'bg-indigo-50 text-indigo-700 ring-indigo-200';
      detail =
        pending > 0
          ? `Enriched ${usedToday} profiles today within today’s limit. ${pending.toLocaleString()} remaining resume automatically when the daily limit resets and the campaign is idle.`
          : `Enriched ${usedToday} profiles today. All connections are up to date.`;
    } else if (phase === 'cooldown') {
      badgeLabel = 'Cooldown';
      badgeClass = 'bg-rose-50 text-rose-700 ring-rose-200';
      const until = contactProgress?.cooldownUntil
        ? new Date(contactProgress.cooldownUntil).toLocaleString()
        : null;
      detail =
        contactProgress?.error || `Paused to protect your LinkedIn account${until ? ` until ${until}` : ''}.`;
    } else if (phase === 'stopped') {
      badgeLabel = 'Paused by user';
      badgeClass = 'bg-slate-100 text-slate-700 ring-slate-200';
      detail = `Enrichment was stopped (${pending.toLocaleString()} still pending). Click Sync now to resume.`;
    } else if (phase === 'failed') {
      badgeLabel = 'Paused (error)';
      badgeClass = 'bg-rose-50 text-rose-700 ring-rose-200';
      detail = contactProgress?.error || 'Contact enrichment paused. Refresh LinkedIn and click Sync now.';
    } else if (phase === 'all_done') {
      badgeLabel = 'Checks complete';
      badgeClass = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
      detail = 'Every synced connection has been checked for email, phone, and company details.';
    } else if (phase === 'completed' && pending > 0) {
      badgeLabel = 'Batch complete';
      badgeClass = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
      detail = `Enriched ${contactProgress?.processedCount ?? 0} profile(s) (${contactProgress?.foundCount ?? 0} found). ${pending.toLocaleString()} remaining will continue automatically as daily capacity becomes available.`;
    }

    return {
      totalConn,
      fetched,
      pending,
      coveragePct,
      dailyLimit,
      usedToday,
      dailyPct,
      lookupReason,
      badgeLabel,
      badgeClass,
      detail,
      isRunning: contactProgress?.status === 'running',
    };
  }, [syncStatus, contactProgress, nowMs, usage]);

  const filtered = Boolean(appliedQuery || appliedHeadline || contactFilter !== 'all');
  const dirty = query.trim() !== appliedQuery || headline.trim() !== appliedHeadline;
  function clearFilters() {
    setQuery('');
    setAppliedQuery('');
    setHeadline('');
    setAppliedHeadline('');
    setPage(1);
    setContactFilter('all');
  }
  const metrics = [
    {
      label: 'Connections',
      count: syncStatus?.connectionCount,
      Icon: IconUsers,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'With email',
      count: syncStatus?.withEmailCount,
      Icon: IconMail,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'With phone',
      count: syncStatus?.withPhoneCount,
      Icon: IconPhone,
      color: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'With company',
      count: syncStatus?.withCompanyCount,
      Icon: IconBuilding,
      color: 'bg-amber-50 text-amber-700',
    },
  ];
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
              <IconBrandLinkedin className="text-blue-600" size={21} />
              LinkedIn connections
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {!syncStatus
                ? 'Sync status unavailable'
                : lastSync?.status === 'running'
                  ? 'Syncing connections'
                  : lastSync?.lastSyncedAt
                    ? 'Last synced ' + new Date(lastSync.lastSyncedAt).toLocaleString()
                    : (lastSync?.status ?? 'Not synced yet')}
              {lastSync && (
                <>
                  {' '}
                  · {lastSync.syncedCount.toLocaleString()}
                  {lastSync.totalCount ? ' / ' + lastSync.totalCount.toLocaleString() : ''} synced
                </>
              )}
            </p>
            {lastSync?.error && (
              <p role="alert" className="mt-1 break-words text-xs text-rose-700">
                {lastSync.error}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={syncing}
              onClick={() => void kickSync({ forceFull: false })}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-main px-4 text-sm font-semibold text-white hover:bg-brand-main/90 disabled:opacity-60"
              title="Sync new connections and automatically fetch their contact & company details"
            >
              {syncing ? <IconLoader2 size={16} className="animate-spin" /> : <IconRefresh size={16} />}
              Sync now
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => void kickSync({ forceFull: true })}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-60"
              title="Re-scan your entire LinkedIn network and enrich any pending connections"
            >
              Full resync
            </button>
            {contactProgress?.status === 'running' ? (
              <button
                type="button"
                onClick={() => void handleStopContactInfo()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-50 px-4 text-sm font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
              >
                <IconPlayerStop size={16} />
                Stop enrichment ({contactProgress.processedCount}/{contactProgress.totalCount})
              </button>
            ) : null}
          </div>
        </div>
        {lastSync?.status === 'running' && lastSync.totalCount ? (
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-main transition-all"
              style={{
                width: `${Math.min(100, (lastSync.syncedCount / lastSync.totalCount) * 100)}%`,
              }}
            />
          </div>
        ) : null}

        <dl className="my-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
          {metrics.map(({ label, count, Icon, color }) => (
            <div key={label} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 sm:p-4">
              <dt className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                <Icon className={'size-7 rounded-lg p-1.5 ' + color} />
                {label}
              </dt>
              <dd className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                {count?.toLocaleString() ?? '—'}
              </dd>
            </div>
          ))}
        </dl>
        {syncStatus && (
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-800">Contact &amp; company enrichment</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${enrichmentSummary.badgeClass}`}
                >
                  {enrichmentSummary.isRunning ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                  ) : null}
                  {enrichmentSummary.badgeLabel}
                </span>
              </div>
              <span className="text-xs font-medium text-slate-600">
                {enrichmentSummary.pending.toLocaleString()} pending
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600">{enrichmentSummary.detail}</p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-500">
                  <span>Profiles checked</span>
                  <span className="font-semibold text-slate-700">
                    {enrichmentSummary.fetched.toLocaleString()} /{' '}
                    {enrichmentSummary.totalConn.toLocaleString()} ({enrichmentSummary.coveragePct}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Profiles checked"
                  aria-valuenow={enrichmentSummary.coveragePct}
                  className="h-2 overflow-hidden rounded-full bg-slate-200/80"
                >
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${enrichmentSummary.coveragePct}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-500">
                  <UsageTooltip content={enrichmentSummary.lookupReason}>
                    <span className="underline decoration-dotted underline-offset-2">Lookups today</span>
                  </UsageTooltip>
                  <span className="font-semibold text-slate-700">
                    {enrichmentSummary.usedToday} / {enrichmentSummary.dailyLimit || '—'} profiles
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Daily lookups used"
                  aria-valuenow={enrichmentSummary.dailyPct}
                  className="h-2 overflow-hidden rounded-full bg-slate-200/80"
                >
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${enrichmentSummary.dailyPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
        <details className="mt-3 text-xs leading-5 text-slate-600">
          <summary className="cursor-pointer font-medium text-blue-700">How sync and enrichment work</summary>
          The extension syncs new connections daily. Contact checks pause during campaigns or when the daily
          limit is reached. A checked profile may have no visible email or phone number. Select connections
          below to add them to a prospect list.
        </details>
      </section>
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <label className="relative min-w-[min(100%,220px)] flex-1">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
            Search
          </span>
          <IconSearch size={16} className="pointer-events-none absolute bottom-3 left-3 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                setPage(1);
                setAppliedQuery(query.trim());
                setAppliedHeadline(headline.trim());
              }
            }}
            placeholder="Name or headline"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-300"
          />
        </label>
        <label className="min-w-[200px] flex-1">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
            Headline contains
          </span>
          <input
            disabled={!pro} title={pro?undefined:'Advanced filters are included in Pro'} value={headline}
            onChange={(event) => setHeadline(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                setPage(1);
                setAppliedQuery(query.trim());
                setAppliedHeadline(headline.trim());
              }
            }}
            placeholder="e.g. founder"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-300"
          />
        </label>
        <label className="min-w-[165px] flex-1">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
            Contact
          </span>
          <select
            disabled={!pro} title={pro?undefined:'Advanced filters are included in Pro'} value={contactFilter}
            onChange={(event) => {
              setPage(1);
              setContactFilter(event.target.value as ContactFilter);
            }}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-300"
          >
            <option value="all">All contacts</option>
            <option value="has_email">Has email</option>
            <option value="missing_email">Missing email</option>
            <option value="has_phone">Has phone</option>
            <option value="not_fetched">Not fetched yet</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() => {
            setPage(1);
            setAppliedQuery(query.trim());
            setAppliedHeadline(headline.trim());
          }}
          className="h-11 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Apply filters
        </button>
        {(filtered || dirty) && (
          <button
            type="button"
            onClick={clearFilters}
            className="h-11 text-sm font-medium text-blue-700 hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto text-sm font-semibold text-slate-800">
          {waitingForRows
            ? 'Loading…'
            : loadError
              ? 'Results unavailable'
              : total.toLocaleString() + (filtered ? ' matching' : ' connections')}
        </span>
        {dirty && (
          <p className="w-full text-xs text-amber-800">Apply your search before selecting all matches.</p>
        )}
        <button
          type="button"
          disabled={dirty || waitingForRows || loadError || total === 0}
          onClick={() => void selectAllMatching()}
          className="inline-flex min-h-9 items-center rounded-lg bg-white px-3 text-xs font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-blue-50 disabled:opacity-50"
        >
          Select all results
        </button>
        <button
          type="button"
          disabled={loading || (syncStatus?.connectionCount ?? 0) === 0}
          onClick={() => void selectEverything()}
          className="inline-flex min-h-9 items-center rounded-lg bg-white px-3 text-xs font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-blue-50 disabled:opacity-50"
        >
          Select entire network
        </button>
        <button
          type="button"
          disabled={dirty || waitingForRows || loadError || selected.size === 0}
          onClick={() => void clearMatching()}
          className="inline-flex min-h-9 items-center rounded-lg bg-white px-3 text-xs font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-blue-50 disabled:opacity-50"
        >
          Clear matching
        </button>
        <button
          type="button"
          disabled={selected.size === 0}
          onClick={() => setSelected(new Set())}
          className="inline-flex min-h-9 items-center rounded-lg bg-white px-3 text-xs font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-blue-50 disabled:opacity-50"
        >
          Clear all
        </button>
        {headline.trim() && (
          <button
            type="button"
            disabled={syncing}
            onClick={() => void kickSync({ forceFull: true, headlineFilter: headline.trim() })}
            className="inline-flex min-h-9 items-center rounded-lg bg-white px-3 text-xs font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-blue-50 disabled:opacity-50"
            title="Ask the extension to re-scan and only upload matching headlines"
          >
            Sync matching headlines
          </button>
        )}
      </div>

      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
          <span className="text-sm font-semibold text-slate-800">{selected.size} selected</span>
          <select
            aria-label="Destination prospect list"
            value={listId}
            onChange={(event) => setListId(event.target.value)}
            className="h-10 min-w-[200px] max-w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">Pick a prospect list</option>
            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 items-center gap-1 rounded-xl bg-white px-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200"
          >
            <IconPlus size={14} />
            New list
          </button>
          <button
            type="button"
            disabled={importing || exporting || !listId}
            onClick={() => void importSelected()}
            className="inline-flex h-10 items-center rounded-xl bg-brand-main px-4 text-sm font-semibold text-white disabled:opacity-60"
          >
            {importing ? 'Adding…' : 'Add to prospect list'}
          </button>
          <button
            type="button"
            disabled={!pro||exporting || importing} title={pro?undefined:'Export with Pro'}
            onClick={() => void handleExport('csv')}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-800 disabled:opacity-60"
          >
            {exporting ? <IconLoader2 size={14} className="animate-spin" /> : <IconDownload size={14} />}
            Export CSV {!pro&&'· Pro'}
          </button>
          <button
            type="button"
            disabled={!pro||exporting || importing} title={pro?undefined:'Export with Pro'}
            onClick={() => void handleExport('xlsx')}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 text-sm font-semibold text-teal-800 disabled:opacity-60"
          >
            {exporting ? <IconLoader2 size={14} className="animate-spin" /> : <IconDownload size={14} />}
            Export Excel {!pro&&'· Pro'}
          </button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {waitingForRows ? (
          <div className="p-6">
            <div className="h-28 skeleton" />
          </div>
        ) : loadError ? (
          <div role="alert" className="p-6 text-sm">
            Couldn’t load connections.{' '}
            <button type="button" onClick={() => refresh()} className="font-medium text-blue-700 underline">
              Try again
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <IconBrandLinkedin size={28} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              {total === 0 && !filtered
                ? 'No LinkedIn connections synced yet'
                : 'No connections match this filter'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {total === 0 && !filtered ? (
                <>
                  Connect the{' '}
                  <Link href="/dashboard/settings/extension" className="font-semibold text-brand-main">
                    GrowSeeker extension
                  </Link>
                  , stay signed into LinkedIn, then sync.
                </>
              ) : (
                'Try another search or clear the headline filter.'
              )}
            </p>
            {total === 0 && !filtered ? (
              <button
                type="button"
                disabled={syncing}
                onClick={() => void kickSync({ forceFull: true })}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-main px-4 text-sm font-semibold text-white"
              >
                <IconRefresh size={16} />
                Sync connections
              </button>
            ) : null}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left max-lg:block lg:min-w-[720px]">
              <thead className="max-lg:block border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                <tr className="max-lg:block">
                  <th className="hidden px-5 py-3.5 lg:table-cell">
                    <input
                      type="checkbox"
                      checked={allSelectedOnPage}
                      onChange={toggleAll}
                      aria-label="Select all on page"
                      id="connections-page-selection"
                      className="size-4 accent-blue-600"
                    />
                    <label className="ml-2 lg:hidden" htmlFor="connections-page-selection">
                      Select page
                    </label>
                  </th>
                  <th className="hidden px-5 py-3.5 lg:table-cell">Name</th>
                  <th className="hidden px-5 py-3.5 lg:table-cell">Company & Role</th>
                  <th className="hidden px-5 py-3.5 lg:table-cell">Contact</th>
                  <th className="hidden px-5 py-3.5 lg:table-cell">Connected</th>
                  <th className="hidden px-5 py-3.5 lg:table-cell">LinkedIn</th>
                </tr>
              </thead>
              <tbody className="max-lg:block divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className={
                      'max-lg:grid max-lg:grid-cols-[auto_minmax(0,1fr)] max-lg:gap-2 max-lg:p-4 max-lg:[&>td]:p-0 max-lg:[&>td:not(:first-child)]:col-start-2 [&>td]:[overflow-wrap:anywhere] ' +
                      (selected.has(row.id) ? 'bg-blue-50/80' : 'hover:bg-slate-50/80')
                    }
                  >
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        className="size-4 accent-blue-600"
                        checked={selected.has(row.id)}
                        onChange={() => toggleOne(row.id)}
                        aria-label={`Select ${row.fullName}`}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span
                          aria-hidden="true"
                          className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-semibold text-blue-800"
                        >
                          {row.fullName?.trim().slice(0, 1).toUpperCase() || '?'}
                        </span>
                        {row.fullName}
                      </div>
                      {row.location ? (
                        <div className="mt-0.5 text-xs text-slate-400">{row.location}</div>
                      ) : null}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {row.companyName ? (
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 font-medium text-slate-800">
                            <IconBuilding size={14} className="shrink-0 text-slate-400" />
                            {row.companyLinkedinUrl ? (
                              <a
                                href={row.companyLinkedinUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="hover:text-brand-main hover:underline"
                              >
                                {row.companyName}
                              </a>
                            ) : (
                              <span>{row.companyName}</span>
                            )}
                          </div>
                          {row.currentTitle || row.headline ? (
                            <div className="text-xs text-slate-500">{row.currentTitle || row.headline}</div>
                          ) : null}
                          {row.companyWebsite ? (
                            <a
                              href={row.companyWebsite}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-brand-main hover:underline"
                            >
                              <IconWorld size={12} className="shrink-0" />
                              <span className="truncate max-w-[200px]">
                                {row.companyWebsite.replace(/^https?:\/\/(www\.)?/i, '')}
                              </span>
                            </a>
                          ) : null}
                        </div>
                      ) : (
                        <span>{row.headline || '—'}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {row.email || row.phone || row.websites?.length || row.twitterHandle ? (
                        <div className="space-y-1">
                          {row.email ? (
                            <a
                              href={`mailto:${row.email}`}
                              className="flex items-center gap-1.5 text-slate-800 hover:text-brand-main hover:underline"
                            >
                              <IconMail size={14} className="shrink-0 text-slate-400" />
                              <span className="truncate max-w-[220px]">{row.email}</span>
                            </a>
                          ) : null}
                          {row.phone ? (
                            <a
                              href={`tel:${row.phone}`}
                              className="flex items-center gap-1.5 text-slate-700 hover:text-brand-main hover:underline"
                            >
                              <IconPhone size={14} className="shrink-0 text-slate-400" />
                              <span>{row.phone}</span>
                            </a>
                          ) : null}
                          {row.websites?.[0] ? (
                            <a
                              href={row.websites[0]}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 text-slate-500 hover:text-brand-main hover:underline"
                            >
                              <IconWorld size={14} className="shrink-0 text-slate-400" />
                              <span className="truncate max-w-[200px]">
                                {row.websites[0].replace(/^https?:\/\/(www\.)?/i, '')}
                              </span>
                            </a>
                          ) : null}
                          {row.twitterHandle ? (
                            <span className="inline-block text-[11px] text-slate-400">
                              @{row.twitterHandle}
                            </span>
                          ) : null}
                        </div>
                      ) : row.contactInfoFetchedAt ? (
                        <span className="text-slate-500">None listed</span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2 py-1 text-amber-800">Not checked</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      <span className="lg:hidden">Connected · </span>
                      {row.connectedOnDate || '—'}
                    </td>
                    <td className="px-5 py-4">
                      <a
                        href={row.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-brand-main hover:underline"
                      >
                        Profile
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>
            {rows.length} shown · {total} total
            {selected.size ? ` · ${selected.size} selected` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={waitingForRows || page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg px-2 py-1 ring-1 ring-slate-200 disabled:opacity-40"
            >
              Prev
            </button>
            <span>
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={waitingForRows || page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg px-2 py-1 ring-1 ring-slate-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <CreateListDialog
        open={createOpen}
        busy={creating}
        onClose={() => setCreateOpen(false)}
        onCreate={createList}
      />
    </div>
  );
}
