'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  IconBolt,
  IconChevronDown,
  IconChevronUp,
  IconExternalLink,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconRefresh,
  IconTrash,
} from '@tabler/icons-react';
import { toast } from 'sonner';
import {
  checkAllPostAutomationsNow,
  checkPostAutomationNow,
  deletePostAutomation,
  formatCheckInterval,
  getPostAutomation,
  leadStatusBadgeClass,
  leadStatusLabel,
  listPostAutomations,
  retryPostAutomationLead,
  retryPostAutomationPublicReply,
  updatePostAutomation,
  type PostAutomation,
  type PostAutomationLead,
} from '@/lib/post-automations';
import { btnOutline, btnPrimary } from '@/components/ui/styles';
import { PostAutomationModal } from './PostAutomationModal';

export function PostAutomationsView() {
  const [items, setItems] = useState<PostAutomation[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [leadsByAuto, setLeadsByAuto] = useState<Record<string, PostAutomationLead[]>>({});
  const [loadingLeads, setLoadingLeads] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const pollTimersRef = useRef<number[]>([]);
  const expandedIdRef = useRef<string | null>(null);
  expandedIdRef.current = expandedId;

  const clearPollTimers = useCallback(() => {
    for (const id of pollTimersRef.current) window.clearTimeout(id);
    pollTimersRef.current = [];
  }, []);

  const refreshData = useCallback(async (targetId?: string | null) => {
    const data = await listPostAutomations().catch(() => null);
    if (data) setItems(data);
    const openId = targetId ?? expandedIdRef.current;
    if (openId) {
      const detail = await getPostAutomation(openId).catch(() => null);
      if (detail) {
        setLeadsByAuto((prev) => ({ ...prev, [openId]: detail.leads ?? [] }));
      }
    }
  }, []);

  // Extension scans take ~10–20s; re-fetch a few times so newly matched commenters show up automatically.
  const scheduleFollowUpRefresh = useCallback(
    (targetId?: string | null) => {
      clearPollTimers();
      for (const delayMs of [6000, 14000, 24000]) {
        const t = window.setTimeout(() => {
          void refreshData(targetId);
        }, delayMs);
        pollTimersRef.current.push(t);
      }
    },
    [clearPollTimers, refreshData],
  );

  useEffect(() => () => clearPollTimers(), [clearPollTimers]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await listPostAutomations();
      setItems(data);
    } catch {
      toast.error('Failed to load automations.');
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleRefresh() {
    try {
      setRefreshing(true);
      const { queued } = await checkAllPostAutomationsNow().catch(() => ({ queued: 0 }));
      await refreshData();
      if (queued > 0) {
        toast.success(`Scanning ${queued} active post${queued === 1 ? '' : 's'} via extension…`);
        scheduleFollowUpRefresh();
      }
    } catch {
      toast.error('Could not refresh.');
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCheckNow(id: string) {
    try {
      setCheckingId(id);
      await checkPostAutomationNow(id);
      toast.success('Checking post comments via extension…');
      scheduleFollowUpRefresh(id);
    } catch {
      toast.error('Could not trigger comment check.');
    } finally {
      setCheckingId(null);
    }
  }

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleExpand(id: string) {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    try {
      setLoadingLeads(id);
      const detail = await getPostAutomation(id);
      setLeadsByAuto((prev) => ({ ...prev, [id]: detail.leads ?? [] }));
    } catch {
      toast.error('Could not load commenters.');
    } finally {
      setLoadingLeads(null);
    }
  }

  async function handleToggleStatus(item: PostAutomation) {
    const next = item.status === 'active' ? 'paused' : 'active';
    try {
      await updatePostAutomation(item.id, { status: next });
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: next } : x)));
      toast.success(next === 'active' ? 'Automation resumed.' : 'Automation paused.');
    } catch {
      toast.error('Could not update status.');
    }
  }

  async function handleDelete(id: string) {
    try {
      await deletePostAutomation(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast.success('Automation deleted.');
    } catch {
      toast.error('Could not delete automation.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-main/10 text-brand-main">
            <IconBolt size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Comment-to-DM Automations</p>
            <p className="text-xs text-slate-500">
              Keyword match · Auto-connect &amp; daily check · Next-day DM · Smart public reply
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className={btnOutline}
            title="Scan active posts now & refresh leads"
          >
            <IconRefresh size={15} className={refreshing ? 'animate-spin' : undefined} />
            Refresh &amp; Scan
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <IconPlus size={15} /> Attach to any post
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-xl bg-slate-100" />
      ) : items.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-main/10 text-brand-main">
            <IconBolt size={20} />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-800">No Comment-to-DM automations yet</p>
            <p className="text-xs text-slate-500">
              Enable Auto-DM in any post draft, or paste an existing LinkedIn post URL.
            </p>
          </div>
          <button type="button" onClick={() => setModalOpen(true)} className={btnOutline}>
            <IconPlus size={14} /> Attach to a LinkedIn post
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            const leads = leadsByAuto[item.id] ?? [];
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                          item.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : item.status === 'draft'
                              ? 'bg-violet-50 text-violet-700 ring-violet-200'
                              : 'bg-slate-100 text-slate-600 ring-slate-200'
                        }`}
                      >
                        {item.status === 'draft' ? 'Waiting for publish' : item.status}
                      </span>
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {item.postLabel || 'LinkedIn post'}
                      </p>
                      {item.postUrl ? (
                        <a
                          href={item.postUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-400 hover:text-brand-main"
                          title="Open LinkedIn post"
                        >
                          <IconExternalLink size={14} />
                        </a>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>Keywords:</span>
                      {item.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700"
                        >
                          {kw}
                        </span>
                      ))}
                      <span className="ml-1 text-[11px] text-slate-400">
                        · {formatCheckInterval(item.checkIntervalMinutes)}
                      </span>
                      {item.lastScrapedAt ? (
                        <span className="ml-1 text-[11px] text-slate-400">
                          · Scanned{' '}
                          {(() => {
                            const mins = Math.max(
                              0,
                              Math.round((Date.now() - Date.parse(item.lastScrapedAt)) / 60_000),
                            );
                            return mins < 1 ? 'just now' : `${mins}m ago`;
                          })()}
                        </span>
                      ) : item.status === 'active' ? (
                        <span className="ml-1 text-[11px] text-slate-400">· Scans every 15m</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-3 text-center">
                      <div>
                        <p className="font-semibold text-slate-900">{item.stats.matched}</p>
                        <p className="text-[10px] text-slate-400">Matched</p>
                      </div>
                      <div>
                        <p className="font-semibold text-amber-600">{item.stats.invitesSent}</p>
                        <p className="text-[10px] text-slate-400">Invites</p>
                      </div>
                      <div>
                        <p className="font-semibold text-emerald-600">{item.stats.dmsSent}</p>
                        <p className="text-[10px] text-slate-400">DMs Sent</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 border-l border-slate-100 pl-3">
                      {item.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => void handleCheckNow(item.id)}
                          disabled={checkingId === item.id}
                          title="Check comments now"
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-main"
                        >
                          <IconRefresh
                            size={15}
                            className={checkingId === item.id ? 'animate-spin' : undefined}
                          />
                        </button>
                      ) : null}
                      {item.status !== 'draft' ? (
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(item)}
                          title={item.status === 'active' ? 'Pause' : 'Resume'}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        >
                          {item.status === 'active' ? (
                            <IconPlayerPause size={15} />
                          ) : (
                            <IconPlayerPlay size={15} />
                          )}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => void toggleExpand(item.id)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        title="View commenters"
                      >
                        {isExpanded ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <IconTrash size={15} />
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded ? (
                  <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3">
                    {loadingLeads === item.id ? (
                      <p className="text-xs text-slate-400">Loading commenters…</p>
                    ) : leads.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No matching comments detected yet. Extension polls every ~20 min.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {leads.map((lead) => (
                          <div
                            key={lead.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <a
                                href={lead.profileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-slate-800 hover:text-brand-main"
                              >
                                {lead.fullName || lead.profileUrl}
                              </a>
                              <p className="truncate text-[11px] text-slate-500">
                                “{lead.commentText}”
                              </p>
                              {lead.lastError &&
                              (lead.status === 'failed' || !lead.publicReplySentAt) ? (
                                <p className="mt-0.5 text-[11px] text-red-600">{lead.lastError}</p>
                              ) : null}
                            </div>
                            <div className="flex items-center gap-2">
                              {lead.publicReplySentAt ? (
                                <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                                  Replied
                                </span>
                              ) : item.publicReplyEnabled &&
                                (lead.status === 'dm_sent' || lead.status === 'invite_sent') ? (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await retryPostAutomationPublicReply(lead.id);
                                      toast.success('Public comment reply queued.');
                                      void handleRefresh();
                                    } catch {
                                      toast.error('Could not queue reply.');
                                    }
                                  }}
                                  className="text-[11px] font-medium text-brand-main hover:underline"
                                >
                                  Retry reply
                                </button>
                              ) : null}
                              {lead.status === 'failed' ? (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await retryPostAutomationLead(lead.id);
                                      toast.success('Lead queued for retry.');
                                      void handleRefresh();
                                    } catch {
                                      toast.error('Could not retry lead.');
                                    }
                                  }}
                                  className="text-[11px] font-medium text-brand-main hover:underline"
                                >
                                  Retry
                                </button>
                              ) : null}
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${leadStatusBadgeClass(lead.status)}`}
                              >
                                {leadStatusLabel(lead.status)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <PostAutomationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => void load()}
      />
    </div>
  );
}
