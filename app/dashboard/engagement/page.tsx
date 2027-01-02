'use client';
import {Upgrade,usePro} from '@/components/billing/PlanAccess';
import { Activity } from '@/components/engagement/Activity';
import {
  comparePosts,
  Insights,
  Performance,
  PostCounts,
  SortPosts,
  type PostSort,
} from '@/components/engagement/Performance';
import { ExtensionStatus } from '@/components/engagement/ExtensionStatus';
import {
  RetryNote,
  TrackingStatus,
  sweepMessage,
  trackingLine,
  when,
} from '@/components/engagement/TrackingStatus';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft,
  RefreshCw,
  Plus,
  Settings2,
  Inbox,
  Sparkles,
  ArrowUpRight,
  Send,
} from 'lucide-react';
import api from '@/lib/api';
import { sendToExtensionRuntime } from '@/lib/extension-bridge';
import { useAuth } from '@/context/AuthContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnPrimary, btnOutline } from '@/components/ui/styles';
import {
  base,
  config,
  field,
  message,
  platform,
  modes,
  postMode,
  labels,
  reachable,
  replyLabel,
  type State,
  type Entry,
  type Post,
  type Sweep,
} from '@/components/engagement/data';

const tabs = [
  'All',
  'Needs approval',
  'Queued',
  'Potential leads',
  'Auto-replied',
  'Replied',
  'Ignored',
  'Retry',
  'Failed',
  'Check thread',
];
const repliesIn = (list: Entry[]) => list.reduce((n, c) => n + (c.thread?.count ?? 0), 0);
const done = (c: Entry) => ['sent', 'answered'].includes(c.status);
function match(c: Entry, tab: string) {
  return (
    tab === 'All' ||
    (tab === 'Needs approval' && c.status === 'draft') ||
    (tab === 'Queued' && ['queued', 'sending'].includes(c.status)) ||
    (tab === 'Potential leads' && (c.analysis?.fit === 'high' || c.analysis?.intent === 'buying')) ||
    (tab === 'Auto-replied' && c.automatic && c.status === 'sent') ||
    (tab === 'Replied' && done(c)) ||
    (tab === 'Ignored' && c.status === 'ignored') ||
    (tab === 'Retry' && c.status === 'retry') ||
    (tab === 'Failed' && c.status === 'failed') ||
    (tab === 'Check thread' && c.status === 'unknown')
  );
}
const date = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
const status = (c: Entry) =>
  c.automatic && c.status === 'sent' ? 'Auto-replied' : (labels[c.status] ?? c.status);
const tone = (c: Entry) =>
  ['failed', 'unknown', 'retry'].includes(c.status)
    ? 'text-amber-800'
    : done(c)
      ? 'text-emerald-700'
      : 'text-blue-700';
export default function Page() {
  const { activeWorkspaceId } = useAuth();
  return <Threads key={activeWorkspaceId} />;
}
function Threads() {
 const pro=usePro();
  const [data, setData] = useState<State>();
  const [error, fail] = useState('');
  const [lists, setLists] = useState<{ id: string; name: string; isSystemList?: boolean }[]>([]);
  const [tab, setTab] = useState('All'),
    [selected, select] = useState(''),
    [query, search] = useState(''),
    // Undefined until a post is opened. An empty string shows every post together.
    [postId, filter] = useState<string>();
  const [busy, lock] = useState('');
  const [order, sortBy] = useState<PostSort>('activity');
  const [stoppedOnly, onlyStopped] = useState(false);
  const sweeping = Boolean(data?.tracking?.platforms.some((t) => t.state === 'running'));
  const [drafts, write] = useState<Record<string, string>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const load = useCallback(async () => {
    try {
      setData((await api.get(base)).data.data);
      fail('');
    } catch (e) {
      fail(message(e));
    }
  }, []);
  useEffect(() => {
    const initial = setTimeout(load, 0);
    api
      .get('/api/lists')
      .then((r) => setLists(r.data.data))
      .catch(() => undefined);
    const timer = setInterval(() => {
      if (!document.hidden && !busy) void load();
    }, sweeping ? 8000 : 45000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [load, busy, sweeping]);
  useEffect(() => {
    const wake = () => {
      if (!document.hidden)
        void sendToExtensionRuntime({ kind: 'engagement-wake' }).catch(() => undefined);
    };
    wake();
    document.addEventListener('visibilitychange', wake);
    return () => document.removeEventListener('visibilitychange', wake);
  }, []);
  const ready = Boolean(data);
  const xEnabled = Boolean(data?.xEnabled);
  useEffect(() => {
    if (!ready || !location.hash.startsWith('#selection=')) return;
    const ticket = location.hash.slice(11);
    history.replaceState(null, '', location.pathname);
    void sendToExtensionRuntime({ kind: 'engagement-selection', ticket }).then((reply) => {
      const result = reply.ok ? (reply.result as { body?: string; platform?: string }) : null;
      if (result?.platform === 'x' && !xEnabled) {
        toast.error('The engagement inbox supports LinkedIn comments only.');
        return;
      }
      const area = dialog.current?.querySelector('textarea');
      if (!result?.body || !area) {
        toast.error('Selection expired. Paste the comment manually.');
        return;
      }
      area.value = result.body;
      dialog.current?.showModal();
    });
  }, [ready, xEnabled]);
  if (!data)
    return (
      <p className="p-6" role="status">
        {error || 'Opening your inbox…'}
      </p>
    );
  const { settings: p, stats, comments, posts, connections, usage } = data;
  const visible = comments
    .filter(
      (c) =>
        match(c, tab) &&
        (!postId || c.post_id === postId) &&
        [c.author, c.body, c.headline, c.analysis?.intent]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    )
    .sort(
      (a, b) =>
        Number(!!a.viewed) - Number(!!b.viewed) || Date.parse(b.received) - Date.parse(a.received),
    );
  const stopped = posts.filter((r) => r.tracking === 'stopped').length;
  const ranked = posts
    .filter((r) => !stoppedOnly || !stopped || r.tracking === 'stopped')
    .map((r) => {
      const own = comments.filter((x) => x.post_id === r.id);
      return {
        r,
        own,
        unseen: own.filter((x) => !x.viewed).length,
        latest: Math.max(0, ...own.map((x) => Date.parse(x.received))),
      };
    })
    .sort((a, b) =>
      order === 'activity' ? b.unseen - a.unseen || b.latest - a.latest : comparePosts(order, a.r, b.r),
    );
  const c = comments.find((r) => r.id === selected);
  const post = posts.find((r) => r.id === c?.post_id);
  const text = c ? (drafts[c.id] ?? c.draft ?? '') : '';
  const remote = !!(c?.actor && !c.actor.startsWith('https://') && connections[c.platform] && post?.key);
  const thread =
    c?.platform === 'x' && /^\d{8,24}$/.test(c.remote_id)
      ? 'https://x.com/i/status/' + c.remote_id
      : post?.url && c?.remote_id.startsWith('urn:li:comment:')
        ? post.url + '?commentUrn=' + encodeURIComponent(c.remote_id)
        : post?.url;

  const current = posts.find((r) => r.id === postId);
  const manual = !!c && (['failed', 'unknown', 'retry'].includes(c.status) || !(remote || reachable(c)));
  const waiting =
    data.nextReply && Date.parse(data.nextReply) > Date.parse(data.now) ? data.nextReply : null;
  const clock = (value: string) =>
    new Date(value).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const scan = (r: Post) => {
    if (!r.key) return 'No published link to scan';
    if (p.paused || !p[r.platform]) return 'Monitoring is off';
    if (r.published_at && Date.parse(r.published_at) < Date.parse(data.now) - p.days * 86400000)
      return 'Outside ' + p.days + '-day auto-sync window';
    const line = trackingLine(r, Date.parse(data.now));
    if (line) return line;
    if (r.deferredUntil) return 'Retry scheduled · ' + date(new Date(r.deferredUntil).toISOString());
    if (!r.checked) return 'First scan pending';
    const next = Date.parse(r.checked) + p.syncMinutes * 60000;
    return (
      'Scanned ' +
      date(r.checked) +
      ' · Next ' +
      (next > Date.parse(data.now) ? date(new Date(next).toISOString()) : 'when free')
    );
  };

  function openComment(id: string) {
    select(id);
    const row = comments.find((item) => item.id === id);
    if (!row || row.viewed) return;
    void api.post(base + '/view', { id }).catch(() => undefined);
    setData((old) =>
      old
        ? {
            ...old,
            comments: old.comments.map((item) => (item.id === id ? { ...item, viewed: true } : item)),
          }
        : old,
    );
  }
  const smart = Boolean(data.tracking?.enabled);
  const sweeps = (data.tracking?.platforms ?? []).filter((t) => t.total);
  const cooling = sweeps.length > 0 && sweeps.every((t) => (t.availableAt ?? 0) > Date.parse(data.now));
  const syncAll = smart && !postId;
  async function retryNow(target: Record<string, string>) {
    if (busy) return;
    lock('retry');
    try {
      await api.post(base + '/retry', target);
      void sendToExtensionRuntime({ kind: 'engagement-wake' }).catch(() => undefined);
      toast.success('Queued. The extension will try again shortly.');
    } catch (e) {
      toast.error(message(e));
    } finally {
      await load();
      lock('');
    }
  }
  async function run(action: string, params: Record<string, unknown> = {}) {
    if (busy) return;
    lock(action);
    try {
      if (action === 'sync-all') {
        const res = await api.post(base + '/sync-all', {});
        const reply = await sendToExtensionRuntime({ kind: 'engagement-sync', ticket: res.data.data.ticket });
        const done = reply.ok ? (reply.result as { sweeps?: Sweep[] })?.sweeps : undefined;
        if (!done?.length)
          toast.error(
            !reply.ok && reply.error && reply.error !== 'extension-id-missing'
              ? reply.error
              : 'Connect or reload the GrowSeeker Chrome extension and try again.',
          );
        for (const s of done ?? []) {
          const m = sweepMessage(s);
          if (m.ok) toast.success(m.text);
          else toast.error(m.text);
        }
        void sendToExtensionRuntime({ kind: 'engagement-wake' }).catch(() => undefined);
        return;
      }
      const path = ['import', 'sync'].includes(action) ? action : 'action';
      const res = await api.post(
        base + '/' + path,
        path === 'action' ? { action, id: c?.id, revision: c?.revision, ...params } : params,
      );
      if (action === 'sync') {
        const reply = await sendToExtensionRuntime({
          kind: 'engagement-sync',
          ticket: res.data.data.ticket,
        });
        const count = reply.ok ? (reply.result as { count?: number })?.count : undefined;
        if (count === undefined) {
          toast.error(
            !reply.ok && reply.error && reply.error !== 'extension-id-missing'
              ? reply.error
              : 'Connect or reload the GrowSeeker Chrome extension and try again.',
          );
        } else toast.success(count + ' comments checked on one post.');
        return;
      }
      if (action === 'import') {
        dialog.current?.querySelector('form')?.reset();
        dialog.current?.close();
        select(res.data.data.id);
        setTab('All');
        filter('');
        search('');
      }
      if (c && ['draft', 'generate', 'send', 'confirmed'].includes(action))
        write((old) => {
          const next = { ...old };
          delete next[c.id];
          return next;
        });
      toast.success(
        action === 'send'
          ? res.data.data?.queued
            ? 'Approved. The extension will post it.'
            : 'Reply published'
          : action === 'lead'
            ? 'Added to prospect list'
            : 'Inbox updated',
      );
    } catch (e) {
      toast.error(message(e));
    } finally {
      await load();
      lock('');
    }
  }
  return (
    <div className="mx-auto max-w-7xl space-y-3 text-sm text-slate-900">
      <PageHeader
        title="Engagement inbox"

        actions={
          <>
            <Link className={btnOutline} href={config}>
              <Settings2 size={16} />
              {p.paused ? 'Paused' : modes[p.mode]}
            </Link>
            <button
              className={btnOutline}
              disabled={!!busy || (syncAll && (cooling || !sweeps.length || p.paused))}
              title={syncAll && cooling ? 'Available again at ' + when(Math.min(...sweeps.map((t) => t.availableAt!))) : undefined}
              onClick={() => (syncAll ? run('sync-all') : run('sync', { postId: postId || undefined }))}
            >
              <RefreshCw size={15} className={busy.startsWith('sync') ? 'animate-spin' : ''} />
              {busy.startsWith('sync')
                ? 'Checking…'
                : postId
                  ? 'Sync post'
                  : syncAll
                    ? cooling
                      ? 'Sync all at ' + when(Math.min(...sweeps.map((t) => t.availableAt!)))
                      : 'Sync all'
                    : 'Sync next post'}
            </button>
            <button
              className={btnPrimary}
              disabled={!posts.length}
              onClick={() => dialog.current?.showModal()}
            >
              <Plus size={16} />
              Add comment
            </button>
          </>
        }
      />
      <ExtensionStatus data={data} />
      <TrackingStatus
        tracking={data.tracking}
        now={Date.parse(data.now)}
        busy={!!busy}
        onRetry={(k) => retryNow({ platform: k })}
      />
      {(error || data.error) && (
        <p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-900">
          {error || data.error}{' '}
          <Link className="underline" href={config}>
            Settings
          </Link>
        </p>
      )}
      <Performance data={data} />
      <Activity data={data} />
      <details className="rounded-lg px-1 py-1 text-xs text-slate-600">
        <summary className="cursor-pointer">
          Today (UTC) ·{' '}
          {!pro ? `${usage.generations+(usage.x_generations??0)}/50 AI requests` : data.xEnabled
            ? `AI requests: LinkedIn ${usage.generations}/${p.daily}, X ${usage.x_generations ?? 0}/${p.xDaily}`
            : `${usage.generations}/${p.daily} AI requests`}{' '}
          · {usage.tokens} tokens · Usage & lifetime analytics
        </summary>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries({
            Generated: stats.generated,
            'Human approvals': stats.approved,
            Dismissed: stats.dismissed,
            'High ICP fit': stats.matched,
            'Prospects added': stats.leads,
            ...(stats.automatic ? { 'Auto-replied': stats.automatic } : {}),
            'Conversation continued': stats.continued,
            'Average minutes to reply': stats.minutes ?? '—',
            'Approval rate': stats.generated
              ? Math.round((100 * stats.approved) / stats.generated) + '%'
              : '—',
            'Dismissal rate': stats.generated
              ? Math.round((100 * stats.dismissed) / stats.generated) + '%'
              : '—',
          }).map(([k, v]) => (
            <span key={k}>
              {k} <strong>{v}</strong>
            </span>
          ))}
        </div>
      </details>
      <div className="flex gap-2 overflow-x-auto">
        {tabs
          .filter((t) => t !== 'Auto-replied' || stats.automatic > 0)
          .map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                if (postId === undefined) filter('');
                select('');
              }}
              className={
                'shrink-0 rounded-full px-3 py-2 text-xs font-medium ' +
                (t === tab ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100')
              }
            >
              {t} · {comments.filter((r) => match(r, t) && (!postId || r.post_id === postId)).length}
            </button>
          ))}
      </div>
      <div className="flex min-h-[530px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <aside
          className={
            (postId === undefined && !c ? 'block' : 'hidden md:block') +
            // On desktop the right pane sets the height and the list stretches to fill it.
            ' max-h-[75vh] w-full shrink-0 overflow-auto border-r border-slate-200 md:max-h-none md:w-[34%] md:[contain:size]'
          }
        >
          <button
            aria-pressed={!postId}
            onClick={() => {
              filter('');
              select('');
            }}
            className={
              'flex w-full items-center justify-between gap-2 p-4 text-left font-medium hover:bg-blue-50 ' +
              (postId ? '' : 'md:bg-blue-50')
            }
          >
            All posts · {ranked.length}
            <small className="text-slate-500">Last {p.days} days</small>
          </button>
          {ranked.length > 1 && <SortPosts value={order} onChange={sortBy} />}
          {stopped > 0 && (
            <label className="flex items-center gap-2 border-t border-slate-100 px-4 py-2 text-xs text-rose-800">
              <input type="checkbox" checked={stoppedOnly} onChange={(e) => onlyStopped(e.target.checked)} />
              Only stopped posts ({stopped})
            </label>
          )}
          {ranked.map(({ r, own, unseen }) => {
            const pending = own.filter((x) => x.status === 'draft').length;
            const queued = own.filter((x) => ['queued', 'sending'].includes(x.status)).length;
            const issues = own.filter((x) => ['failed', 'unknown'].includes(x.status)).length;
            const retry = own.filter((x) => x.status === 'retry').length;
            return (
              <div key={r.id}>
              <button
                aria-pressed={postId === r.id}
                onClick={() => {
                  filter(r.id);
                  select('');
                }}
                className={
                  'block w-[calc(100%-1rem)] m-2 rounded-xl border border-l-4 p-3 text-left transition hover:shadow-md ' +
                  (postId === r.id
                    ? 'border-blue-600 bg-blue-100'
                    : unseen
                      ? 'border-blue-200 border-l-blue-500 bg-blue-50'
                      : issues
                        ? 'border-rose-100 border-l-rose-400 bg-rose-50'
                        : pending
                          ? 'border-amber-100 border-l-amber-400 bg-amber-50'
                          : 'border-slate-200 bg-slate-50')
                }
              >
                <span className="flex items-center justify-between gap-2 text-xs">
                  <strong
                    className={
                      'rounded px-2 py-1 text-white ' +
                      (r.platform === 'linkedin' ? 'bg-blue-700' : 'bg-slate-900')
                    }
                  >
                    {platform(r.platform)}
                  </strong>
                  <span className="text-slate-500">{modes[postMode(p, r)]}</span>
                </span>
                <span className="my-2 line-clamp-2 break-words font-medium">{r.body}</span>
                <span className="flex flex-wrap gap-x-2 text-xs font-medium text-slate-600">
                  <PostCounts post={r} />
                  {r.metrics?.comments != null
                    ? null
                    : r.total != null
                    ? r.total + ' incl. replies'
                    : own.length
                      ? own.length + ' in inbox'
                      : r.checked
                        ? 'No comments in inbox'
                        : 'Awaiting scan'}
                  {issues > 0 && <span className="text-rose-700">{issues} need attention</span>}
                  {retry > 0 && <span className="text-amber-800">{retry} retry</span>}
                  {repliesIn(own) > 0 && <span>{replyLabel(repliesIn(own))}</span>}
                  {unseen > 0 && <span className="text-blue-700">{unseen} new</span>}
                  {r.boosted && <span className="text-violet-700">Active again</span>}
                  {pending > 0 && <span className="text-amber-800">{pending} to approve</span>}
                  {queued > 0 && <span className="text-emerald-700">{queued} queued</span>}
                </span>
                <span
                  className={
                    'mt-1 block text-xs ' +
                    (r.retry ? (r.retry.stopped ? 'text-rose-700' : 'text-amber-800') : r.tracking === 'queued' ? 'text-blue-700' : 'text-slate-500')
                  }
                  title={r.retry?.error}
                >
                  {scan(r)}
                </span>
              </button>
              {r.retry?.stopped && (
                <p className="-mt-1 mb-2 flex items-start justify-between gap-2 px-5 text-xs text-rose-800">
                  <span>{r.retry.error}</span>
                  <button className="shrink-0 font-semibold underline" disabled={!!busy} onClick={() => retryNow({ postId: r.id })}>
                    Retry now
                  </button>
                </p>
              )}
              </div>
            );
          })}
          {!ranked.length && (
            <p className="border-t border-slate-100 p-6 text-center text-slate-500">
              Published posts from the last {p.days} days will appear here.
            </p>
          )}
        </aside>
        {c ? (
          <section className="min-w-0 flex-1 space-y-5 p-4 sm:p-6">
            <button className="flex items-center gap-1 text-slate-500" onClick={() => select('')}>
              <ArrowLeft size={15} />
              All comments
            </button>
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex justify-between gap-2 text-xs text-slate-500">
                <strong>{platform(c.platform)} · Your post</strong>
                {post?.url && (
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-blue-700"
                  >
                    Open post <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
              <p className="mt-2 line-clamp-4 whitespace-pre-wrap break-words text-slate-600">
                {post?.body || 'Original outside recent posts'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                {c.author[0]}
              </span>
              <div className="min-w-0">
                <strong className="break-words">{c.author}</strong>
                {c.profile && (
                  <a
                    className="ml-2 text-xs text-blue-700"
                    href={c.profile}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View profile ↗
                  </a>
                )}
                <p className="text-xs text-slate-500">{c.headline || date(c.received)}</p>
              </div>
            </div>
            <p className="whitespace-pre-wrap break-words text-base leading-7">{c.body}</p>
            {c.thread && (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3">
                <p className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                  <span>{replyLabel(c.thread.count)}</span>
                  <span className={done(c) ? 'text-emerald-700' : 'text-slate-500'}>
                    {done(c)
                      ? 'You replied'
                      : c.thread.replies.length < c.thread.count
                        ? 'No reply from you found yet'
                        : "You haven't replied"}
                  </span>
                </p>
                {c.thread.replies.map((t, i) => (
                  <div
                    key={i}
                    className={'border-l-2 pl-3 ' + (t.mine ? 'border-emerald-400' : 'border-slate-200')}
                  >
                    <strong className="text-xs">{t.mine ? 'You' : t.author}</strong>
                    <p className="whitespace-pre-wrap break-words text-slate-600">
                      {t.body || 'Reply without text'}
                    </p>
                  </div>
                ))}
                {c.thread.replies.length < c.thread.count && (
                  <p className="text-xs text-slate-500">
                    {c.thread.count - c.thread.replies.length} more on {platform(c.platform)}.
                  </p>
                )}
              </div>
            )}
            {c.analysis && (
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-900">
                <strong className="capitalize">
                  {c.analysis.intent} · {c.analysis.fit} ICP fit
                </strong>
                <p className="mt-1 text-xs leading-5">{c.analysis.reason}</p>
                {c.analysis.skipped && c.status === 'new' && (
                  <p className="mt-1 text-xs leading-5">
                    No draft was written. On X, drafts are prepared for questions, buying intent and
                    requests. You can still suggest or write a reply.
                  </p>
                )}
              </div>
            )}
            {c.retry ? (
              <RetryNote
                retry={c.retry}
                busy={!!busy || p.paused || !p[c.platform]}
                onRetry={
                  !c.retry.stopped
                    ? undefined
                    : c.draft
                      ? reachable(c) && text.trim()
                        ? () => run('send', { text })
                        : undefined
                      : postMode(p, post ?? ({ id: c.post_id, platform: c.platform } as Post)) !== 'off'
                        ? () => run('generate')
                        : undefined
                }
              />
            ) : (
              c.error && <p className="text-amber-800">{c.error}</p>
            )}
            {done(c) ? (
              <div className="rounded-xl bg-emerald-50 p-4 text-emerald-950">
                <strong>
                  {c.automatic
                    ? 'Automatically replied'
                    : c.status === 'answered'
                      ? 'You replied on ' + platform(c.platform)
                      : 'Replied'}
                </strong>
                <p className="whitespace-pre-wrap break-words">{c.reply}</p>
              </div>
            ) : c.status === 'ignored' ? (
              <button disabled={!!busy} className={btnOutline} onClick={() => run('restore')}>
                Restore
              </button>
            ) : c.status === 'queued' ? (
              <div className="space-y-3 rounded-xl bg-blue-50 p-4 text-blue-950">
                <strong>Queued{c.automatic ? ' by Auto-publish' : ''}</strong>
                <p className="whitespace-pre-wrap break-words">{c.draft}</p>
                <p className="text-xs leading-5">
                  The extension posts one reply every 3 to 4 minutes while Chrome is open.
                  {waiting && ' Next reply after ' + clock(waiting) + '.'}
                </p>
                <button disabled={!!busy} className={btnOutline} onClick={() => run('cancel')}>
                  Cancel and edit
                </button>
              </div>
            ) : ['sending', 'generating'].includes(c.status) ? (
              <p>{c.status === 'sending' ? 'Posting this reply now…' : 'Writing a draft…'}</p>
            ) : (
              <>
                {!pro?<div className="rounded-xl bg-indigo-50 p-4 text-sm">{c.draft&&<p>{c.draft}</p>}<Link className="text-indigo-700" href={config}>Manage automatic replies</Link> · <Link href="/dashboard/billing">Edit and review with Pro</Link></div>:<>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>Your reply</strong>
                    {p.mode !== 'off' &&
                    !p.paused &&
                    p[c.platform] &&
                    p.overrides[c.post_id] !== 'off' &&
                    c.status !== 'unknown' ? (
                      <button
                        className="flex items-center gap-1 font-medium text-blue-700"
                        disabled={!!busy}
                        onClick={() => run('generate')}
                      >
                        <Sparkles size={15} />
                        {busy === 'generate' ? 'Writing…' : c.draft ? 'Regenerate' : 'Suggest reply'}
                      </button>
                    ) : (
                      <Link className="text-blue-700" href={config}>
                        AI preferences
                      </Link>
                    )}
                  </div>
                  <textarea
                    className={field}
                    rows={4}
                    maxLength={c.platform === 'x' ? 280 : 1200}
                    placeholder="Write a personal reply…"
                    value={text}
                    onChange={(e) => write({ ...drafts, [c.id]: e.target.value })}
                  />
                  {manual && (
                    <p className="text-xs leading-5 text-slate-500">
                      {c.status === 'unknown'
                        ? 'Open the thread and check whether your reply is there.'
                        : 'You can also post this reply yourself, then mark it as replied.'}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {c.status !== 'unknown' && (
                      <>
                        <button className={btnOutline} disabled={!!busy} onClick={() => run('ignore')}>
                          Ignore
                        </button>
                        <button
                          disabled={!!busy || !text.trim()}
                          className={btnOutline}
                          onClick={() => run('draft', { text })}
                        >
                          Save draft
                        </button>
                      </>
                    )}
                    {c.status === 'unknown' && (
                      <button className={btnOutline} disabled={!!busy} onClick={() => run('restore')}>
                        Not posted, edit again
                      </button>
                    )}
                    {manual && (
                      <>
                        {c.status !== 'unknown' && (
                          <button
                            className={btnOutline}
                            disabled={!text.trim()}
                            onClick={() =>
                              navigator.clipboard
                                .writeText(text)
                                .then(() => toast.success('Copied.'))
                                .catch(() => toast.error('Copy the text manually.'))
                            }
                          >
                            Copy reply
                          </button>
                        )}
                        {thread && (
                          <a
                            className={btnOutline}
                            target="_blank"
                            rel="noopener noreferrer"
                            href={thread}
                          >
                            Open thread <ArrowUpRight size={14} />
                          </a>
                        )}
                        <button
                          className={btnOutline}
                          disabled={!!busy || !text.trim()}
                          onClick={() => {
                            if (confirm('Is this reply already live on ' + platform(c.platform) + '?'))
                              void run('confirmed', { text });
                          }}
                        >
                          Mark as replied
                        </button>
                      </>
                    )}
                    {(remote || reachable(c)) && c.status !== 'unknown' && (
                      <button
                        className={btnPrimary}
                        disabled={!!busy || !text.trim() || p.paused || !p[c.platform]}
                        onClick={() => run('send', { text })}
                      >
                        <Send size={15} />
                        Approve & post
                      </button>
                    )}
                  </div>
                </div>
              </>}</>
            )}
            <div className="border-t border-slate-100 pt-4">
              {c.lead_id ? (
                'Saved to prospects'
              ) : lists.some((l) => !l.isSystemList) ? (
                <select
                  className={field}
                  value=""
                  aria-label="Add to prospect list"
                  disabled={!!busy}
                  onChange={(e) => {
                    if (e.target.value) void run('lead', { listId: e.target.value });
                  }}
                >
                  <option value="">Add to prospect list…</option>
                  {lists
                    .filter((l) => !l.isSystemList)
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                </select>
              ) : (
                <Link href="/dashboard/prospect-lists" className="text-blue-700">
                  Create a prospect list →
                </Link>
              )}
            </div>
          </section>
        ) : (
          <section className={(postId === undefined ? 'hidden md:block' : 'block') + ' min-w-0 flex-1'}>
            <div className="space-y-3 border-b border-slate-100 p-4">
              <button
                className="flex items-center gap-1 text-blue-700 md:hidden"
                onClick={() => filter(undefined)}
              >
                <ArrowLeft size={16} /> Posts
              </button>
              {current && (
                <div>
                  <p className="line-clamp-3 whitespace-pre-wrap break-words font-medium">
                    {current.body}
                  </p>
                  {current.retry && (
                    <div className="mt-2">
                      <RetryNote retry={current.retry} busy={!!busy} onRetry={() => retryNow({ postId: current.id })} />
                    </div>
                  )}
                  <Insights key={current.id} post={current} />
                  <p className="mt-1 text-xs text-slate-500">
                    {current.total
                      ? `${current.total} comments and replies on ${platform(current.platform)} · `
                      : ''}
                    {scan(current)}
                    {current.url && (
                      <a
                        className="ml-2 text-blue-700"
                        href={current.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View post ↗
                      </a>
                    )}
                  </p>
                </div>
              )}
              <input
                className={field}
                placeholder="Search people and comments"
                aria-label="Search comments"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </div>
            <div className="max-h-[65vh] overflow-auto">
              {visible.map((r) => (
                <button
                  key={r.id}
                  onClick={() => openComment(r.id)}
                  className={
                    'block w-full border-b border-slate-100 p-4 text-left hover:bg-blue-50 ' +
                    (r.viewed ? 'text-slate-600' : 'bg-white')
                  }
                >
                  <span className="flex items-center justify-between gap-2">
                    <strong className={'truncate ' + (r.viewed ? 'font-medium' : '')}>
                      {!r.viewed && (
                        <span className="mr-2 inline-block size-2 rounded-full bg-blue-600" />
                      )}
                      {r.author}
                    </strong>
                    <small className="shrink-0 text-slate-500">{date(r.received)}</small>
                  </span>
                  <span className="my-2 line-clamp-2 break-words font-medium text-slate-600">
                    {r.body}
                  </span>
                  {(r.reply || r.draft) && (
                    <span className="mb-2 line-clamp-2 break-words border-l-2 border-slate-200 pl-3 text-slate-500">
                      {r.reply || r.draft}
                    </span>
                  )}
                  <span className={'text-xs font-medium ' + tone(r)}>
                    {!postId && platform(r.platform) + ' · '}
                    {status(r)}
                    {r.analysis && ' · ' + r.analysis.intent}
                  </span>
                  {r.thread && (
                    <span className="text-xs text-slate-500">
                      {' · ' +
                        replyLabel(r.thread.count) +
                        (r.thread.count && !done(r) ? ' · none from you' : '')}
                    </span>
                  )}
                </button>
              ))}
              {!visible.length && (
                <div className="flex flex-col items-center gap-3 p-10 text-center text-slate-500">
                  <Inbox className="text-blue-600" size={34} />
                  {comments.length
                    ? 'No comments here yet.'
                    : 'Comments appear here after the first scan.'}
                  {!comments.length && (
                    <Link className={btnOutline} href={config}>
                      Set up engagement
                    </Link>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
      <p className="text-xs text-slate-500">
        {data.lastSync ? 'Last sync ' + date(data.lastSync) : 'No automatic sync yet'} · Latest 500
        comments · Recent posts from the past {p.days} days
      </p>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,480px)] rounded-2xl p-6 backdrop:bg-slate-950/40"
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const params = Object.fromEntries(new FormData(e.currentTarget));
            if (!params.profile) delete params.profile;
            void run('import', params);
          }}
        >
          <h2 className="text-xl font-semibold">Add a comment</h2>
          <select className={field} name="postId" aria-label="Original post" defaultValue="" required>
            <option value="" disabled>
              Choose your original post
            </option>
            {posts.map((r) => (
              <option key={r.id} value={r.id}>
                {platform(r.platform)} · {r.body.slice(0, 65)}
              </option>
            ))}
          </select>
          <input name="author" required className={field} placeholder="Commenter name" />
          <input name="headline" className={field} placeholder="Role and company (optional)" />
          <input
            name="profile"
            type="url"
            className={field}
            placeholder={`${data.xEnabled ? 'LinkedIn or X' : 'LinkedIn'} profile URL (optional)`}
          />
          <textarea className={field} rows={4} required name="body" placeholder="Paste the comment…" />
          <div className="flex justify-end gap-2">
            <button type="button" className={btnOutline} onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button disabled={!!busy} className={btnPrimary}>
              Add comment
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
