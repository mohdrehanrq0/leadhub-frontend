'use client';
import {activateCampaign} from '@/lib/campaign-activation';

import { useRef, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  IconArrowLeft,
  IconCheck,
  IconClock,
  IconCopy,
  IconMessage,
  IconPlayerPlay,
  IconPlayerStop,
  IconTrash,
  IconUserPlus,
  IconX,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';
import { CampaignOverview } from '@/components/campaigns/CampaignOverview';
import { AddCampaignLeadsModal } from '@/components/campaigns/AddCampaignLeadsModal';
import { SequenceBuilder, ensureSequence } from '@/components/campaigns/SequenceBuilder';
import { btnOutline, btnPrimary, cardClass, inputClass } from '@/components/ui/styles';
import {
  activitySummary,
  canAddCampaignLeads,
  canDeleteCampaign,
  canRemoveCampaignLeads,
  canStartCampaign,
  leadNextStep,
  statusDotClass,
  statusLabel,
  type CampaignActivity,
  type CampaignAnalytics,
  type CampaignDetail,
  type CampaignLeadRow,
  type CampaignSequence,
} from '@/lib/campaigns';
import { toTemplateLead } from '@/lib/message-template';
import { cancelLinkedInCampaignOutbox, flushLinkedInOutbox } from '@/lib/flush-linkedin-outbox';

type Tab = 'analytics' | 'leads' | 'activity' | 'settings';

const LEAD_FILTERS = [
  'all',
  'completed',
  'replied',
  'in_progress',
  'waiting',
  'queued',
  'failed',
  'skipped',
  'dropped',
] as const;

function activityAccent(summary: string) {
  const s = summary.toLowerCase();
  if (s.includes('failed') || s.includes('not sent') || s.includes('dropped')) {
    return { Icon: IconX, tone: 'bg-rose-50 text-rose-600 border-rose-100' };
  }
  if (s.includes('message sent')) {
    return { Icon: IconMessage, tone: 'bg-emerald-50 text-emerald-600 border-emerald-100' };
  }
  if (s.includes('connection request sent') || s.includes('queued connection')) {
    return { Icon: IconUserPlus, tone: 'bg-blue-50 text-blue-600 border-blue-100' };
  }
  if (s.includes('waiting') || s.includes('checked') || s.includes('already sent')) {
    return { Icon: IconClock, tone: 'bg-amber-50 text-amber-700 border-amber-100' };
  }
  return { Icon: IconCheck, tone: 'bg-slate-50 text-slate-600 border-slate-200' };
}

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = String(params.id);
  const [tab, setTab] = useState<Tab>('analytics');
  const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
  const [analytics, setAnalytics] = useState<CampaignAnalytics | null>(null);
  const [pageRows, setPageRows] = useState<CampaignLeadRow[]>([]);
  const [templateLeads, setTemplateLeads] = useState<CampaignLeadRow[]>([]);
  const [leadCounts, setLeadCounts] = useState<Record<string, number>>({ all: 0 });
  const [leadFilter, setLeadFilter] = useState<string>('all');
  const [leadQuery, setLeadQuery] = useState('');
  const [leadPage, setLeadPage] = useState(0);
  const [loadedPage, setLoadedPage] = useState('');
  const [activityQuery, setActivityQuery] = useState('');
  const [leadError, setLeadError] = useState('');
  const latestRequest = useRef(0);
  const [activity, setActivity] = useState<CampaignActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [template, setTemplate] = useState('');
  const [sequence, setSequence] = useState<CampaignSequence | null>(null);
  const [dropDays, setDropDays] = useState(6);
  const [name, setName] = useState('');
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [addLeadsOpen, setAddLeadsOpen] = useState(false);

  const isRunning = campaign?.status === 'active';
  const canEditLeads = campaign ? canRemoveCampaignLeads(campaign.status) : false;
  const canAddLeads = campaign ? canAddCampaignLeads(campaign.status) : false;

  const loadCampaign = useCallback(async () => {
    const res = await api.get(`/api/campaigns/${campaignId}`);
    const data = res.data.data as CampaignDetail;
    setCampaign(data);
    setTemplate(data.settings.messageTemplate);
    setSequence(
      ensureSequence(
        data.settings.sequence,
        data.settings.mode === 'message_1st' ? 'message_1st' : 'invite_then_message',
        data.settings.messageTemplate,
      ),
    );
    setDropDays(data.settings.dropTrackingDays);
    setName(data.name);
  }, [campaignId]);

  const loadAnalytics = useCallback(async () => {
    const res = await api.get(`/api/campaigns/${campaignId}/analytics`);
    setAnalytics(res.data.data);
  }, [campaignId]);

  const pageKey = JSON.stringify([campaignId, leadFilter, leadPage]);
  const loadLeads = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const res = await api.get(`/api/campaigns/${campaignId}/leads`, {
        params: { status: leadFilter, offset: leadPage * 100, limit: 100 },
      });
      if (request !== latestRequest.current) return;
      const counts = res.data.data?.counts ?? { all: 0 };
      setLeadCounts(counts);
      setPageRows(res.data.data?.leads ?? []);
      setLoadedPage(pageKey);
      setLeadError('');
      if (leadPage > 0 && leadPage * 100 >= (counts[leadFilter] ?? 0)) setLeadPage(0);
    } catch (error) {
      if (request === latestRequest.current) setLeadError(pageKey);
      throw error;
    }
  }, [campaignId, leadFilter, leadPage, pageKey]);

  const loadTemplateLeads = useCallback(async () => {
    const res = await api.get(`/api/campaigns/${campaignId}/leads`, {
      params: { status: 'all', limit: 100 },
    });
    setTemplateLeads(res.data.data?.leads ?? []);
    setLeadCounts((prev) => ({ ...prev, ...(res.data.data?.counts ?? {}) }));
  }, [campaignId]);

  const loadActivity = useCallback(async () => {
    const res = await api.get(`/api/campaigns/${campaignId}/activity`);
    setActivity(res.data.data ?? []);
  }, [campaignId]);

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true);
        await loadCampaign();
        await Promise.all([loadAnalytics(), loadActivity(), loadTemplateLeads()]);
      } catch {
        toast.error('Failed to load campaign.');
      } finally {
        setLoading(false);
      }
    })();
  }, [loadCampaign, loadAnalytics, loadActivity, loadTemplateLeads]);

  useEffect(() => {
    if (tab === 'leads') void loadLeads().catch(() => undefined);
  }, [tab, loadLeads]);

  useEffect(() => {
    if (!canEditLeads) setSelectedLeadIds([]);
  }, [canEditLeads]);

  useEffect(() => {
    if (tab === 'settings') void loadTemplateLeads().catch(() => undefined);
  }, [tab, loadTemplateLeads]);

  const editorLeads = useMemo(() => templateLeads.map((lead) => toTemplateLead(lead)), [templateLeads]);

  async function startCampaign() {
    setBusy(true);
    try {
      if(!await activateCampaign(campaignId)){await loadCampaign();return;}
      flushLinkedInOutbox(2500, campaignId);
      window.setTimeout(() => flushLinkedInOutbox(2500, campaignId), 2_000);
      window.setTimeout(() => flushLinkedInOutbox(2500, campaignId), 8_000);
      toast.success('Campaign started. The extension will process leads under today’s LinkedIn caps.');
      await loadCampaign();
      await loadAnalytics();
      await loadLeads();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not start.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function nudgeExtension() {
    const ok = await flushLinkedInOutbox(2500, campaignId);
    if (!ok) {
      toast.error(
        'Extension is unreachable. Reload the GrowSeeker extension, refresh this tab (growseeker.com or local), and keep a LinkedIn tab open.',
      );
      return;
    }
    toast.success(
      campaign?.settings.mode === 'message_1st' && campaign.settings.source === 'people_search'
        ? 'Extension woke up — it should open your People Search and message 1st connections.'
        : 'Extension woke up — it should open the next LinkedIn profile shortly.',
    );
    window.setTimeout(() => {
      void loadLeads();
      void loadAnalytics();
      void loadActivity();
    }, 5_000);
    window.setTimeout(() => {
      void loadLeads();
      void loadActivity();
    }, 20_000);
  }

  async function stopCampaign() {
    setBusy(true);
    try {
      await api.post(`/api/campaigns/${campaignId}/stop`);
      // Drop extension outbox / SERP / reply work for this campaign immediately.
      void cancelLinkedInCampaignOutbox(campaignId);
      toast.success('Campaign stopped. Queue cleared.');
      await loadCampaign();
      await loadLeads();
      await loadAnalytics();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not stop.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function retryAllFailed() {
    setBusy(true);
    try {
      const res = await api.post(`/api/campaigns/${campaignId}/retry-failed`);
      const retried = Number(res.data.data?.retried ?? 0);
      if (retried === 0) {
        toast.message('No failed leads to retry.');
      } else {
        toast.success(`Re-queued ${retried} failed lead${retried === 1 ? '' : 's'}.`);
        flushLinkedInOutbox(2500, campaignId, 'retry');
        window.setTimeout(() => flushLinkedInOutbox(2500, campaignId, 'retry'), 2_000);
      }
      await loadCampaign();
      await loadAnalytics();
      await loadLeads();
      await loadActivity();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not retry failed leads.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeSelectedLeads() {
    if (!canEditLeads || selectedLeadIds.length === 0) return;
    const count = selectedLeadIds.length;
    if (
      !window.confirm(
        `Remove ${count} lead${count === 1 ? '' : 's'} from this campaign? They will also leave the send queue.`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const res = await api.delete(`/api/campaigns/${campaignId}/leads`, {
        data: { leadIds: selectedLeadIds },
      });
      const removed = Number(res.data.data?.removed ?? 0);
      setSelectedLeadIds([]);
      if (removed === 0) {
        toast.message('No leads were removed.');
      } else {
        toast.success(`Removed ${removed} lead${removed === 1 ? '' : 's'} from the campaign.`);
      }
      await loadCampaign();
      await loadAnalytics();
      await loadLeads();
      await loadActivity();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not remove leads.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeOneLead(leadId: string, leadName: string) {
    if (!canEditLeads) return;
    if (!window.confirm(`Remove ${leadName} from this campaign? They will also leave the send queue.`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await api.delete(`/api/campaigns/${campaignId}/leads`, {
        data: { leadIds: [leadId] },
      });
      const removed = Number(res.data.data?.removed ?? 0);
      setSelectedLeadIds((prev) => prev.filter((id) => id !== leadId));
      if (removed === 0) {
        toast.message('Lead was not removed.');
      } else {
        toast.success(`Removed ${leadName} from the campaign.`);
      }
      await loadCampaign();
      await loadAnalytics();
      await loadLeads();
      await loadActivity();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not remove lead.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function recheckAllConnections() {
    setBusy(true);
    try {
      const res = await api.post(`/api/campaigns/${campaignId}/recheck-connections`);
      const rechecked = Number(res.data.data?.rechecked ?? 0);
      if (rechecked === 0) {
        toast.message('No waiting connection requests to recheck.');
      } else {
        toast.success(
          `Queued ${rechecked} connection status check${rechecked === 1 ? '' : 's'}. Keep LinkedIn open.`,
        );
        flushLinkedInOutbox(2500, campaignId, 'recheck');
        window.setTimeout(() => flushLinkedInOutbox(2500, campaignId, 'recheck'), 2_000);
      }
      await loadCampaign();
      await loadAnalytics();
      await loadLeads();
      await loadActivity();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not recheck connections.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveRename() {
    if (!name.trim() || name.trim() === campaign?.name) return;
    setBusy(true);
    try {
      await api.patch(`/api/campaigns/${campaignId}`, { name: name.trim() });
      toast.success('Campaign renamed.');
      await loadCampaign();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not rename.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings() {
    setBusy(true);
    try {
      if (isRunning || campaign?.status === 'completed') {
        await api.patch(`/api/campaigns/${campaignId}`, { name: name.trim() });
        toast.success(
          isRunning ? 'Name saved. Stop the campaign to edit the message template.' : 'Name saved.',
        );
      } else {
        const mode = campaign?.settings.mode === 'message_1st' ? 'message_1st' : 'invite_then_message';
        const seq = ensureSequence(sequence ?? undefined, mode, template);
        const firstBody = seq.steps.find((s) => s.kind === 'message')?.bodyTemplate?.trim() || template;
        await api.patch(`/api/campaigns/${campaignId}`, {
          name: name.trim(),
          messageTemplate: firstBody,
          dropTrackingDays: dropDays,
          sequence: seq,
        });
        toast.success('Settings saved.');
      }
      await loadCampaign();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not save.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function copyCampaign() {
    setBusy(true);
    try {
      const res = await api.post(`/api/campaigns/${campaignId}/duplicate`, { includeLeads: true });
      const copyId = res.data.data.id as string;
      toast.success('Campaign copied as draft.');
      router.push(`/dashboard/campaigns/${copyId}`);
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not copy campaign.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeCampaign() {
    if (!campaign || !canDeleteCampaign(campaign.status)) return;
    if (!window.confirm(`Delete “${campaign.name}”? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api.delete(`/api/campaigns/${campaignId}`);
      void cancelLinkedInCampaignOutbox(campaignId);
      toast.success('Campaign deleted. Related queue removed.');
      router.push('/dashboard/campaigns');
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not delete campaign.',
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading || !campaign) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-4 py-8">
        <div className="h-10 rounded bg-slate-100" />
        <div className="h-40 rounded bg-slate-100" />
      </div>
    );
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'analytics', label: 'Analytics' },
    { id: 'leads', label: `Leads ${leadCounts.all ?? 0}` },
    { id: 'activity', label: 'Activity' },
    { id: 'settings', label: 'Settings' },
  ];

  const leads =
    loadedPage !== pageKey || leadError === pageKey
      ? []
      : pageRows.filter((lead) =>
          [lead.name, lead.companyName, lead.title]
            .join(' ')
            .toLowerCase()
            .includes(leadQuery.trim().toLowerCase()),
        );
  const pages = Math.max(1, Math.ceil((leadCounts[leadFilter] ?? 0) / 100));
  const events = activity.filter((item) =>
    [item.prospectName, activitySummary(item)]
      .join(' ')
      .toLowerCase()
      .includes(activityQuery.trim().toLowerCase()),
  );
  function showLeads(filter: string) {
    setLeadPage(0);
    setLeadFilter(filter);
    setLeadQuery('');
    setSelectedLeadIds([]);
    setTab('leads');
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/dashboard/campaigns"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <IconArrowLeft size={14} /> Campaigns
          </Link>
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${statusDotClass(campaign.status)}`} />
            <h1 className="break-words text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {campaign.name}
            </h1>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-800">
              {statusLabel(campaign.status)}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            {campaign.settings.mode === 'message_1st' ? (
              <>
                Message 1st connections
                {campaign.settings.source === 'people_search'
                  ? ' · People Search'
                  : ' · Synced connections'}
                {' · '}
                {campaign.leadsCount} lead{campaign.leadsCount === 1 ? '' : 's'}
                {campaign.sendStatus
                  ? ` · ${campaign.sendStatus.messagesUsed}/${campaign.sendStatus.messagesAllowed} msgs today`
                  : ' · daily message cap'}
              </>
            ) : (
              <>
                {campaign.leadsCount} lead{campaign.leadsCount === 1 ? '' : 's'} · drop after{' '}
                {campaign.settings.dropTrackingDays} days
                {campaign.sendStatus
                  ? ` · ${campaign.sendStatus.connectsUsed}/${campaign.sendStatus.connectsAllowed} invites today`
                  : null}
              </>
            )}
          </p>
          {campaign.sendStatus ? (
            <p className="text-xs text-slate-500">
              Campaign actions today: {campaign.sendStatus.sentToday}
              {' · '}
              {campaign.sendStatus.wakeSessionActive && campaign.sendStatus.daySession
                ? `Session open since ${new Date(
                    campaign.sendStatus.daySession.wokeAt,
                  ).toLocaleTimeString([], {
                    hour: 'numeric',
                    minute: '2-digit',
                  })} (≈${campaign.sendStatus.daySession.sessionHours}h)`
                : campaign.sendStatus.daySession && !campaign.sendStatus.daySession.active
                  ? 'Session ended — opens again when extension wakes tomorrow'
                  : campaign.sendStatus.inSendWindow
                    ? 'Send window open'
                    : 'Waiting for extension wake to start today'}
              {campaign.sendStatus.nextSendAt
                ? ` · next send ${new Date(campaign.sendStatus.nextSendAt).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}`
                : null}
              {' · '}
              {campaign.sendStatus.connectsRemaining} invites left ·{' '}
              {campaign.sendStatus.messagesRemaining} msgs left
            </p>
          ) : null}
          {campaign.settings.mode === 'message_1st' && campaign.settings.source === 'people_search' ? (
            <p className="max-w-2xl text-xs text-slate-400">
              {[
                campaign.settings.searchQuery?.title && `Title: ${campaign.settings.searchQuery.title}`,
                campaign.settings.searchQuery?.location &&
                  `Location: ${campaign.settings.searchQuery.location}`,
                campaign.settings.searchQuery?.company &&
                  `Company: ${campaign.settings.searchQuery.company}`,
                campaign.settings.searchQuery?.keywords &&
                  `Keywords: ${campaign.settings.searchQuery.keywords}`,
              ]
                .filter(Boolean)
                .join(' · ') || 'People Search filters'}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={btnOutline}
            disabled={busy}
            onClick={() => void copyCampaign()}
          >
            <IconCopy size={16} /> Copy
          </button>
          {canDeleteCampaign(campaign.status) ? (
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
              disabled={busy}
              onClick={() => void removeCampaign()}
            >
              <IconTrash size={16} /> Delete
            </button>
          ) : null}
          {campaign.status === 'active' ? (
            <>
              <button
                type="button"
                className={btnOutline}
                disabled={busy}
                onClick={() => void nudgeExtension()}
              >
                {campaign.settings.mode === 'message_1st' && campaign.settings.source === 'people_search'
                  ? 'Process search messages'
                  : 'Process next lead'}
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                disabled={busy}
                onClick={() => void stopCampaign()}
              >
                <IconPlayerStop size={16} /> Stop campaign
              </button>
            </>
          ) : canStartCampaign(campaign.status) ? (
            <button
              type="button"
              className={btnPrimary}
              disabled={busy}
              onClick={() => void startCampaign()}
            >
              <IconPlayerPlay size={16} /> {campaign.status === 'paused' ? 'Resume' : 'Start'} campaign
            </button>
          ) : campaign.status === 'completed' ? (
            <span className="inline-flex items-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
              Completed
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex w-fit flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              tab === t.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'analytics' &&
        (analytics ? (
          <CampaignOverview
            data={analytics}
            direct={campaign.settings.mode === 'message_1st'}
            sent={campaign.sentCount}
            queued={leadCounts.queued ?? 0}
            onLeads={showLeads}
            onActivity={() => {
              setActivityQuery('');
              setTab('activity');
            }}
          />
        ) : (
          <button
            type="button"
            className={btnOutline}
            onClick={() => void loadAnalytics().catch(() => toast.error('Could not load analytics.'))}
          >
            Retry loading analytics
          </button>
        ))}

      {tab === 'leads' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              {campaign.settings.mode === 'message_1st'
                ? 'Open profile → send message · Hover a next step for details'
                : 'Invite → check next day → send message if connected · Hover a next step for details'}
            </p>
            <div className="flex flex-wrap gap-2">
              {canAddLeads ? (
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={busy}
                  onClick={() => setAddLeadsOpen(true)}
                  title="Add prospects from lists or pick people individually"
                >
                  <IconUserPlus size={15} />
                  Add leads
                </button>
              ) : null}
              {canEditLeads && selectedLeadIds.length > 0 ? (
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  disabled={busy}
                  onClick={() => void removeSelectedLeads()}
                  title="Remove selected leads from this campaign and the send queue"
                >
                  <IconTrash size={15} />
                  Remove selected
                  <span className="ml-1 tabular-nums">{selectedLeadIds.length}</span>
                </button>
              ) : null}
              {(leadCounts.failed ?? 0) > 0 && campaign.status !== 'archived' ? (
                <button
                  type="button"
                  className={btnOutline}
                  disabled={busy}
                  onClick={() => void retryAllFailed()}
                  title="Re-queue every failed lead so the extension tries again"
                >
                  Retry all failed
                  <span className="ml-1 tabular-nums text-rose-600">{leadCounts.failed}</span>
                </button>
              ) : null}
              {(leadCounts.waiting ?? 0) > 0 &&
              campaign.status !== 'archived' &&
              campaign.settings.mode !== 'message_1st' ? (
                <button
                  type="button"
                  className={btnOutline}
                  disabled={busy}
                  onClick={() => void recheckAllConnections()}
                  title="Check LinkedIn now for pending invites instead of waiting until tomorrow"
                >
                  Recheck connections
                  <span className="ml-1 tabular-nums text-amber-700">{leadCounts.waiting}</span>
                </button>
              ) : null}
            </div>
          </div>
          {canAddLeads || canEditLeads ? (
            <p className="text-[11px] text-slate-400">
              Campaign is {statusLabel(campaign.status).toLowerCase()} — add leads from lists or pick
              prospects
              {canEditLeads ? ', or select rows to remove them from the campaign and send queue' : ''}.
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-1.5">
            {LEAD_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={leadFilter === f}
                onClick={() => showLeads(f)}
                className={`rounded-lg px-3 py-2 text-xs font-medium tracking-wide ${
                  leadFilter === f
                    ? 'bg-blue-600 text-white'
                    : 'bg-white ring-1 ring-slate-200 text-slate-600 hover:bg-blue-50'
                }`}
              >
                {statusLabel(f)}
                <span className="ml-1 tabular-nums opacity-70">{leadCounts[f] ?? 0}</span>
              </button>
            ))}
            <input
              className={`${inputClass} ml-auto max-w-[260px] text-sm`}
              type="search"
              aria-label="Search leads on this page"
              placeholder="Search leads on this page"
              value={leadQuery}
              onChange={(e) => {
                setLeadQuery(e.target.value);
                setSelectedLeadIds([]);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              {leads.length} shown · {leadCounts[leadFilter] ?? 0} in filter
            </span>
            {pages > 1 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className={btnOutline}
                  disabled={!leadPage}
                  onClick={() => {
                    setSelectedLeadIds([]);
                    setLeadPage(leadPage - 1);
                  }}
                >
                  Previous
                </button>
                Page {leadPage + 1} of {pages}
                <button
                  type="button"
                  className={btnOutline}
                  disabled={leadPage >= pages - 1}
                  onClick={() => {
                    setSelectedLeadIds([]);
                    setLeadPage(leadPage + 1);
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[760px] table-fixed text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                <tr>
                  {canEditLeads ? (
                    <th className="w-10 px-3 py-2.5">
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 rounded border-slate-300"
                        checked={
                          leads.length > 0 && leads.every((l) => selectedLeadIds.includes(l.leadId))
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedLeadIds((prev) => [
                              ...new Set([...prev, ...leads.map((l) => l.leadId)]),
                            ]);
                          } else {
                            const visible = new Set(leads.map((l) => l.leadId));
                            setSelectedLeadIds((prev) => prev.filter((id) => !visible.has(id)));
                          }
                        }}
                        aria-label="Select all visible leads"
                      />
                    </th>
                  ) : null}
                  <th className={`${canEditLeads ? 'w-[32%]' : 'w-[36%]'} px-4 py-2.5`}>Lead</th>
                  <th className="w-[16%] px-4 py-2.5">Status</th>
                  <th className={`${canEditLeads ? 'w-[24%]' : 'w-[28%]'} px-4 py-2.5`}>Next</th>
                  <th className="w-[14%] px-4 py-2.5">Updated</th>
                  {canEditLeads ? <th className="w-[10%] px-3 py-2.5 text-right"> </th> : null}
                </tr>
              </thead>
              <tbody>
                {leads.length === 0 ? (
                  <tr>
                    <td
                      colSpan={canEditLeads ? 6 : 4}
                      className="px-4 py-10 text-center text-sm text-slate-400"
                    >
                      {leadError === pageKey ? (
                        <button
                          type="button"
                          className={btnOutline}
                          onClick={() =>
                            void loadLeads().catch(() => toast.error('Could not load leads.'))
                          }
                        >
                          Retry loading leads
                        </button>
                      ) : loadedPage !== pageKey ? (
                        'Loading leads…'
                      ) : leadQuery ? (
                        'No matches on this page.'
                      ) : (
                        'No leads in this filter.'
                      )}
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => {
                    const next = leadNextStep(lead);
                    const subtitle = [lead.title, lead.companyName].filter(Boolean).join(' · ');
                    const nextTone =
                      next.tone === 'message'
                        ? 'bg-emerald-50 text-emerald-800 ring-emerald-100'
                        : next.tone === 'wait'
                          ? 'bg-amber-50 text-amber-800 ring-amber-100'
                          : next.tone === 'danger'
                            ? 'bg-rose-50 text-rose-700 ring-rose-100'
                            : 'bg-slate-50 text-slate-700 ring-slate-100';
                    const checked = selectedLeadIds.includes(lead.leadId);
                    return (
                      <tr
                        key={lead.id}
                        className={
                          checked
                            ? 'bg-blue-50'
                            : 'border-b border-slate-100 last:border-0 hover:bg-slate-50'
                        }
                      >
                        {canEditLeads ? (
                          <td className="px-3 py-2.5">
                            <input
                              type="checkbox"
                              className="h-3.5 w-3.5 rounded border-slate-300"
                              checked={checked}
                              onChange={(e) => {
                                setSelectedLeadIds((prev) =>
                                  e.target.checked
                                    ? [...new Set([...prev, lead.leadId])]
                                    : prev.filter((id) => id !== lead.leadId),
                                );
                              }}
                              aria-label={`Select ${lead.name}`}
                            />
                          </td>
                        ) : null}
                        <td className="px-4 py-2.5">
                          <div className="truncate font-medium text-slate-900" title={lead.name}>
                            {lead.name}
                          </div>
                          <div className="truncate text-xs text-slate-400" title={subtitle || undefined}>
                            {subtitle || '—'}
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotClass(lead.status)}`}
                            />
                            <span className="truncate text-sm text-slate-800">
                              {statusLabel(lead.status)}
                            </span>
                          </div>
                          {lead.lastError ? (
                            <div
                              className="mt-0.5 truncate text-[11px] text-rose-600"
                              title={lead.lastError}
                            >
                              {lead.lastError}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex min-w-0 items-center gap-2" title={next.hint}>
                            <span
                              className={`inline-flex max-w-full truncate rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${nextTone}`}
                            >
                              {next.label}
                            </span>
                            {next.meta ? (
                              <span className="shrink-0 text-[11px] tabular-nums text-slate-400">
                                {next.meta}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-xs tabular-nums text-slate-400">
                          {lead.sentAt || lead.lastEventAt
                            ? new Date(lead.sentAt || lead.lastEventAt!).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                              })
                            : '—'}
                        </td>
                        {canEditLeads ? (
                          <td className="px-3 py-2.5 text-right">
                            <button
                              type="button"
                              className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                              disabled={busy}
                              title={`Remove ${lead.name}`}
                              onClick={() => void removeOneLead(lead.leadId, lead.name)}
                            >
                              <IconTrash size={14} />
                            </button>
                          </td>
                        ) : null}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'activity' && (
        <div className="space-y-3">
          {activity.length === 0 ? (
            <div className={`${cardClass} text-sm text-slate-500`}>
              No activity yet. When the extension sends invites or checks connections, the timeline will
              show here.
            </div>
          ) : (
            <div className={`${cardClass} !p-0`}>
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-900">Activity timeline</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Review recent connection checks, invitations and messages.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 px-5 py-3">
                <input
                  type="search"
                  value={activityQuery}
                  onChange={(e) => setActivityQuery(e.target.value)}
                  className={inputClass + ' max-w-md'}
                  placeholder="Find a person or event"
                  aria-label="Search loaded activity"
                />
                <span className="text-xs text-slate-500">
                  {events.length} of {activity.length} recent events
                </span>
              </div>
              {!events.length && <p className="p-5 text-sm text-slate-500">No matching events.</p>}
              <ol className="ml-9 border-l border-slate-200 pb-3">
                {events.map((item) => {
                  const summary = activitySummary(item);
                  const { Icon, tone } = activityAccent(summary);
                  return (
                    <li key={item.id} className="-ml-[18px] flex items-start gap-3 py-4 pr-5">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${tone}`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="text-sm font-semibold text-slate-900">{item.prospectName}</div>
                          <time className="shrink-0 text-xs text-slate-400">
                            {new Date(item.occurredAt).toLocaleString()}
                          </time>
                        </div>
                        <div className="mt-0.5 text-sm text-slate-700">{summary}</div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-4">
          {isRunning ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Running campaigns can be renamed anytime. Stop the campaign before changing the message
              template or other settings.
            </div>
          ) : null}

          <div className={`${cardClass} space-y-5`}>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Campaign details</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {campaign.settings.mode === 'message_1st'
                  ? 'Message-only 1st connections (no invite tracking).'
                  : 'Name and invite tracking window.'}
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="campaign-name" className="text-xs font-semibold text-slate-600">
                  Campaign name
                </label>
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    id="campaign-name"
                    value={name}
                    disabled={campaign.status === 'archived'}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => {
                      if (
                        (isRunning || campaign.status === 'paused') &&
                        name.trim() &&
                        name.trim() !== campaign.name
                      ) {
                        void saveRename();
                      }
                    }}
                  />
                </div>
              </div>
              {campaign.settings.mode === 'message_1st' ? (
                <div className="space-y-1 md:col-span-1">
                  <label className="text-xs font-semibold text-slate-600">Mode</label>
                  <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    Message 1st ·{' '}
                    {campaign.settings.source === 'people_search'
                      ? 'People Search'
                      : 'Synced connections'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <label htmlFor="tracking-days" className="text-xs font-semibold text-slate-600">
                    Invitation tracking window (days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    className={inputClass}
                    id="tracking-days"
                    value={dropDays}
                    disabled={
                      isRunning || campaign.status === 'completed' || campaign.status === 'archived'
                    }
                    onChange={(e) => setDropDays(Number(e.target.value) || 6)}
                  />
                </div>
              )}
            </div>
            {campaign.settings.mode === 'message_1st' && campaign.settings.source === 'people_search' ? (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">People Search filters</label>
                <ul className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <li>Network: 1st connections</li>
                  {campaign.settings.searchQuery?.title ? (
                    <li>Title: {campaign.settings.searchQuery.title}</li>
                  ) : null}
                  {campaign.settings.searchQuery?.location ? (
                    <li>Location: {campaign.settings.searchQuery.location}</li>
                  ) : null}
                  {campaign.settings.searchQuery?.company ? (
                    <li>Company: {campaign.settings.searchQuery.company}</li>
                  ) : null}
                  {campaign.settings.searchQuery?.keywords ? (
                    <li>Keywords: {campaign.settings.searchQuery.keywords}</li>
                  ) : null}
                </ul>
                {campaign.settings.searchUrl ? (
                  <p
                    className="break-all text-[11px] text-slate-400"
                    title={campaign.settings.searchUrl}
                  >
                    Auto URL: {campaign.settings.searchUrl}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className={`${cardClass} space-y-4`}>
            {sequence ? (
              <SequenceBuilder
                value={sequence}
                mode={campaign.settings.mode === 'message_1st' ? 'message_1st' : 'invite_then_message'}
                disabled={isRunning || campaign.status === 'completed' || campaign.status === 'archived'}
                leads={editorLeads}
                onNeedLeads={() => setTab('leads')}
                onChange={(next) => {
                  setSequence(next);
                  const first = next.steps.find((s) => s.kind === 'message')?.bodyTemplate ?? template;
                  setTemplate(first);
                }}
              />
            ) : null}
          </div>

          <div className="sticky bottom-2 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
            <span className="mr-auto text-sm font-medium text-slate-600">
              {sequence?.steps.length ?? 0} steps ·{' '}
              {campaign.settings.mode === 'message_1st'
                ? 'Existing connections'
                : 'Invite and follow up'}
            </span>
            <button
              type="button"
              className={btnPrimary}
              disabled={
                busy ||
                !name.trim() ||
                campaign.status === 'archived' ||
                (isRunning && name.trim() === campaign.name)
              }
              onClick={() => void saveSettings()}
            >
              {isRunning ? 'Save name' : campaign.status === 'completed' ? 'Save name' : 'Save settings'}
            </button>
            {isRunning ? (
              <p className="text-xs text-amber-700">Only the name can be saved while running.</p>
            ) : null}
          </div>
        </div>
      )}

      {addLeadsOpen && canAddLeads ? (
        <AddCampaignLeadsModal
          campaignId={campaignId}
          onClose={() => setAddLeadsOpen(false)}
          onAdded={async () => {
            await Promise.all([
              loadCampaign(),
              loadAnalytics(),
              loadLeads(),
              loadTemplateLeads(),
              loadActivity(),
            ]);
          }}
        />
      ) : null}
    </div>
  );
}
