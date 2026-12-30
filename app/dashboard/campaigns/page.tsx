'use client';
import {usePro} from '@/components/billing/PlanAccess';

import { useEffect, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  IconCopy,
  IconPlus,
  IconTrash,
  IconSearch,
  IconSend,
  IconUsers,
  IconClock,
  IconCircleCheck,
} from '@tabler/icons-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnOutline, btnPrimary, cardClass } from '@/components/ui/styles';
import { canDeleteCampaign, statusDotClass, statusLabel, type CampaignSummary } from '@/lib/campaigns';
import { cancelLinkedInCampaignOutbox } from '@/lib/flush-linkedin-outbox';

export default function CampaignsPage() {
 const pro=usePro();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<CampaignSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [failed, setFailed] = useState(false);
  const shown = campaigns.filter(
    (c) =>
      (status === 'all' || c.status === status) && c.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadCampaigns() {
    const res = await api.get('/api/campaigns');
    setCampaigns(res.data.data ?? []);
    setFailed(false);
  }

  useEffect(() => {
    void (async () => {
      try {
        setLoading(true);
        await loadCampaigns();
      } catch {
        setFailed(true);
        toast.error('Failed to load campaigns.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function copyCampaign(id: string, e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setBusyId(id);
    try {
      const res = await api.post(`/api/campaigns/${id}/duplicate`, { includeLeads: true });
      const copyId = res.data.data.id as string;
      toast.success('Campaign copied as draft.');
      router.push(`/dashboard/campaigns/${copyId}`);
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not copy campaign.',
      );
    } finally {
      setBusyId(null);
    }
  }

  async function removeCampaign(id: string, name: string, e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Delete “${name}”? This cannot be undone.`)) return;
    setBusyId(id);
    try {
      await api.delete(`/api/campaigns/${id}`);
      void cancelLinkedInCampaignOutbox(id);
      toast.success('Campaign deleted. Related queue removed.');
      await loadCampaigns();
    } catch (err) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Could not delete campaign.',
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Outreach"
        title="Campaigns"
        description={pro?"Run up to 10 campaigns at once.":"Free includes one active campaign. Pause it to start another or upgrade to run up to 10."}
        actions={
          <div className="flex gap-2">
          <Link href="/dashboard/inbox" className={btnOutline}>Inbox</Link>
          <Link href="/dashboard/campaigns/new" className={btnPrimary}>
            <IconPlus size={16} /> Create campaign
          </Link>
          </div>
        }
      />

      {loading ? (
        <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
      ) : failed ? (
        <div role="alert" className={cardClass}>
          Campaigns couldn’t load.{' '}
          <button
            className="text-blue-700 underline"
            onClick={() => void loadCampaigns().catch(() => toast.error('Could not reload campaigns.'))}
          >
            Try again
          </button>
        </div>
      ) : campaigns.length === 0 ? (
        <div className={`${cardClass} text-center text-sm text-slate-500`}>
          No campaigns yet.{' '}
          <Link href="/dashboard/campaigns/new" className="font-semibold text-brand-main hover:underline">
            Create your first campaign
          </Link>
          .
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              {
                label: 'Running campaigns',
                value: campaigns.filter((c) => c.status === 'active').length,
                Icon: IconSend,
                color: 'bg-blue-50 text-blue-700',
              },
              {
                label: 'Campaign leads',
                value: campaigns.reduce((n, c) => n + c.leadsCount, 0),
                Icon: IconUsers,
                color: 'bg-violet-50 text-violet-700',
              },
              {
                label: 'Waiting for acceptance',
                value: campaigns.reduce((n, c) => n + c.waitingCount, 0),
                Icon: IconClock,
                color: 'bg-amber-50 text-amber-700',
              },
              {
                label: 'Sequences finished',
                value: campaigns.reduce((n, c) => n + c.completedCount, 0),
                Icon: IconCircleCheck,
                color: 'bg-emerald-50 text-emerald-700',
              },
            ].map(({ label, value, Icon, color }) => (
              <div
                key={label}
                className="flex flex-col-reverse justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{label}</p>
                  <strong className="mt-1 block text-2xl font-semibold tracking-tight tabular-nums">
                    {value.toLocaleString()}
                  </strong>
                </div>
                <Icon className={'size-10 shrink-0 rounded-xl p-2.5 ' + color} />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 py-2">
            <label className="relative min-w-[180px] flex-1">
              <IconSearch size={17} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="search"
                aria-label="Search campaign names"
                placeholder="Search campaigns"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm focus:outline-blue-500"
              />
            </label>
            <select
              aria-label="Campaign status"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All statuses</option>
              {['active', 'draft', 'paused', 'completed', 'archived'].map((key) => (
                <option key={key} value={key}>
                  {statusLabel(key)}
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-500" aria-live="polite">
              {shown.length} of {campaigns.length}
            </span>
          </div>
          {!shown.length && (
            <div className={cardClass}>
              No matching campaigns.{' '}
              <button
                onClick={() => {
                  setQuery('');
                  setStatus('all');
                }}
                className="text-blue-700 underline"
              >
                Clear filters
              </button>
            </div>
          )}
          {shown.map((c) => (
            <div
              key={c.id}
              className={`${cardClass} flex flex-col gap-4 transition hover:border-blue-300 hover:shadow-md lg:flex-row lg:items-center lg:justify-between`}
            >
              <Link href={`/dashboard/campaigns/${c.id}`} className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass(c.status)}`} />
                  <h3 className="min-w-0 truncate text-base font-semibold text-slate-900">{c.name}</h3>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                    {statusLabel(c.status)}
                  </span>
                </div>
                <p className="text-sm text-slate-500">
                  {c.settings.mode === 'message_1st' ? 'Existing connections · ' : ''}
                  {c.leadsCount} lead{c.leadsCount === 1 ? '' : 's'} · {c.sentCount} sent
                  {c.settings.mode === 'message_1st' ? '' : ` · ${c.waitingCount} waiting`}
                </p>
              </Link>
              <div className="w-full lg:w-44">
                <div className="mb-2 flex justify-between text-xs text-slate-600">
                  <span>Finished</span>
                  <span>
                    {c.completedCount} / {c.leadsCount}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{
                      width:
                        (c.leadsCount ? Math.min(100, (c.completedCount / c.leadsCount) * 100) : 0) + '%',
                    }}
                  />
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={btnOutline}
                  disabled={busyId === c.id}
                  title="Copy as draft"
                  onClick={(e) => void copyCampaign(c.id, e)}
                >
                  <IconCopy size={14} />
                  <span className="hidden sm:inline">Copy</span>
                </button>
                {canDeleteCampaign(c.status) ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    disabled={busyId === c.id}
                    title="Delete campaign"
                    onClick={(e) => void removeCampaign(c.id, c.name, e)}
                  >
                    <IconTrash size={14} />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                ) : null}
                <Link
                  href={`/dashboard/campaigns/${c.id}`}
                  className="ml-auto rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                >
                  Open →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
