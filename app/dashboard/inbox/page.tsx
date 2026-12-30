'use client';
import {Upgrade,usePro} from '@/components/billing/PlanAccess';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { isAxiosError } from 'axios';
import { IconInbox, IconSend, IconRefresh, IconArrowLeft, IconBrandLinkedin } from '@tabler/icons-react';
import api from '@/lib/api';
import { sendToExtensionRuntime } from '@/lib/extension-bridge';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnPrimary, btnOutline } from '@/components/ui/styles';

const base = '/api/campaigns/inbox';
type Row = {
  id: string;
  name: string | null;
  key: string;
  campaign: string;
  campaignId: string;
  inboundAt: string;
  preview: string | null;
  readAt: string | null;
};
type Detail = Row & {
  syncedAt: string | null;
  unconfirmed: boolean;
  messages: { at: number; outbound: boolean; body: string }[] | null;
};
const unread = (r: Row) => !r.readAt || Date.parse(r.readAt) < Date.parse(r.inboundAt);
const label = (r: Row) => r.name || r.key.replace(/^in:/, '');
const date = (at: string | number) =>
  new Date(at).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
export default function Inbox() {
 const pro=usePro();
 if(pro===undefined)return <p className="p-6">Checking your plan…</p>;
 return pro?<PaidInbox/>:<Upgrade title="Manage campaign replies in one inbox">Your campaigns still stop when a reply is detected. Reply on LinkedIn for free, or upgrade to read and respond here.</Upgrade>
}
function PaidInbox(){
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selected, select] = useState('');
  const [detail, setDetail] = useState<Detail>();
  const [query, search] = useState('');
  const [campaign, filter] = useState('');
  const [onlyNew, toggle] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);
  const pane = useRef<HTMLDivElement>(null);
  const load = useCallback(async () => {
    try {
      const res = await api.get(base);
      setRows(res.data.data);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const start = setTimeout(load, 0);
    const interval = setInterval(() => {
      if (!document.hidden) void load();
    }, 15000);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [load]);
  useEffect(() => {
    if (pane.current) pane.current.scrollTop = pane.current.scrollHeight;
  }, [detail]);
  const current = rows.find((r) => r.id === selected);
  const draft = drafts[selected] || '';
  async function run(id: string, text?: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(text ? 'Sending…' : 'Syncing…');
    setError('');
    if (id !== selected) {
      select(id);
      setDetail(undefined);
    }
    const open = async () => {
      const res = await api.post(base + '/open', { id });
      setDetail(res.data.data);
    };
    try {
      if (!text) await open();
      const {
        data: {
          data: { ticket },
        },
      } = await api.post(base + '/prepare', { id, text });
      const reply = await sendToExtensionRuntime({ kind: 'campaign-inbox', ticket });
      if (!reply.ok || !(reply.result as { ok?: boolean })?.ok) {
        await api.post(base + '/cancel', { ticket }).catch(() => undefined);
        throw new Error(
          !reply.ok && reply.error && reply.error !== 'extension-id-missing'
            ? reply.error
            : 'Connect the latest GrowSeeker extension and sign in to LinkedIn.',
        );
      }
      if (text) setDrafts((old) => ({ ...old, [id]: '' }));
      await open();
    } catch (e) {
      setError(
        isAxiosError(e)
          ? e.response?.data?.message ||
              'Could not update the conversation. Check LinkedIn before retrying.'
          : e instanceof Error
            ? e.message
            : 'Conversation unavailable.',
      );
    } finally {
      lock.current = false;
      setBusy('');
      void load();
    }
  }
  const visible = rows.filter(
    (r) =>
      (!campaign || campaign === r.campaignId) &&
      (!onlyNew || unread(r) || r.id === selected) &&
      [label(r), r.campaign, r.preview].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  const messages = [...(detail?.messages || [])];
  const latest =
    current && (!detail || Date.parse(current.inboundAt) > Date.parse(detail.inboundAt))
      ? current
      : detail;
  if (
    latest?.preview &&
    Date.parse(latest.inboundAt) > (messages.filter((m) => !m.outbound).at(-1)?.at || 0)
  )
    messages.push({ body: latest.preview, at: Date.parse(latest.inboundAt), outbound: false });
  const canSend =
    !!detail?.syncedAt && !detail.unconfirmed && !busy && !error && draft.trim().length >= 2;
  return (
    <main className="mx-auto max-w-6xl space-y-5 animate-fade-in">
      <PageHeader
        eyebrow="Outreach"
        title="Campaign inbox"
        description="Read and reply to LinkedIn conversations across your campaigns."
        actions={
          <button className={btnOutline} onClick={load}>
            <IconRefresh size={16} />
            Refresh list
          </button>
        }
      />
      {failed && <p role="alert">Couldn’t refresh the inbox. Try again.</p>}
      <div className="flex h-[calc(100dvh-230px)] min-h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-sm shadow-sm">
        <aside
          className={
            (selected ? 'hidden md:flex' : 'flex') +
            ' w-full flex-col border-r border-slate-200 md:w-[34%]'
          }
        >
          <div className="space-y-3 border-b border-slate-200 p-4">
            <input
              aria-label="Search conversations"
              className="w-full rounded-lg border border-slate-200 p-2.5"
              placeholder="Search people and replies"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Campaign"
              className="w-full rounded-lg bg-slate-50 p-2"
              value={campaign}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All campaigns</option>
              {Array.from(new Map(rows.map((r) => [r.campaignId, r.campaign]))).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-slate-600">
              <input type="checkbox" checked={onlyNew} onChange={(e) => toggle(e.target.checked)} />
              Unread only · {rows.filter(unread).length}
            </label>
          </div>
          <div className="overflow-y-auto">
            {visible.map((r) => (
              <button
                key={r.id}
                disabled={!!busy}
                onClick={() => run(r.id)}
                className={
                  'block w-full border-b border-slate-100 p-4 text-left hover:bg-slate-50 ' +
                  (selected === r.id ? 'bg-blue-50' : '')
                }
              >
                <span className="flex items-center gap-2">
                  {unread(r) && <span aria-label="Unread" className="size-2 rounded-full bg-blue-600" />}
                  <strong className="flex-1 truncate">{label(r)}</strong>
                  <small className="text-slate-500">{date(r.inboundAt)}</small>
                </span>
                <span className="my-1 block truncate text-xs text-blue-700">{r.campaign}</span>
                <span className="block truncate text-slate-600">
                  {r.preview || 'Open to sync reply'}
                </span>
              </button>
            ))}
            {!visible.length && (
              <p className="p-5 text-slate-500">
                {loading
                  ? 'Loading…'
                  : failed
                    ? 'Inbox unavailable'
                    : rows.length
                      ? 'No matching conversations.'
                      : 'New LinkedIn campaign replies will appear here.'}
              </p>
            )}
          </div>
        </aside>
        {current ? (
          <section className="flex min-w-0 flex-1 flex-col">
            <header className="flex items-center gap-3 border-b border-slate-200 p-4">
              <button disabled={!!busy} aria-label="Back to inbox" onClick={() => select('')}>
                <IconArrowLeft size={18} />
              </button>
              <div className="min-w-0 flex-1">
                <strong className="block truncate">{label(current)}</strong>
                <Link
                  className="block truncate text-xs text-blue-700"
                  href={'/dashboard/campaigns/' + current.campaignId}
                >
                  {current.campaign}
                </Link>
              </div>
              <button className={btnOutline} disabled={!!busy} onClick={() => run(selected)}>
                <IconRefresh size={15} />
                {busy || 'Sync'}
              </button>
            </header>
            <div ref={pane} className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-5">
              {messages.map((m, k) => (
                <div key={k} className={'flex flex-col ' + (m.outbound ? 'items-end' : 'items-start')}>
                  <p
                    className={
                      'max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 leading-relaxed [overflow-wrap:anywhere] ' +
                      (m.outbound
                        ? 'rounded-br-sm bg-blue-600 text-white'
                        : 'rounded-bl-sm border border-slate-200 bg-white')
                    }
                  >
                    {m.body}
                  </p>
                  <small className="mt-1 text-slate-500">
                    {m.outbound ? 'You · ' : ''}
                    {date(m.at)}
                  </small>
                </div>
              ))}
              {!messages.length && <p>Sync to load recent messages.</p>}
            </div>
            {(error || detail?.unconfirmed) && (
              <div role="alert" className="bg-amber-50 p-3 text-amber-900">
                {error || 'Delivery unknown. Check LinkedIn and sync before replying.'}{' '}
                <Link className="underline" href="/dashboard/settings/extension">
                  Extension settings
                </Link>
              </div>
            )}
            <form
              className="border-t border-slate-200 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (canSend) void run(selected, draft.trim());
              }}
            >
              <textarea
                aria-label="Reply"
                rows={3}
                maxLength={2000}
                disabled={!!busy}
                value={draft}
                onChange={(e) => setDrafts({ ...drafts, [selected]: e.target.value })}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter')
                    e.currentTarget.form?.requestSubmit();
                }}
                placeholder="Write a LinkedIn reply…"
                className="w-full resize-none rounded-lg border border-slate-200 p-3"
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <IconBrandLinkedin size={16} />
                  {draft.length}/2000
                </span>
                <button disabled={!canSend} className={btnPrimary + ' disabled:opacity-50'}>
                  <IconSend size={16} />
                  Send reply
                </button>
              </div>
            </form>
          </section>
        ) : (
          <div className="hidden flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-slate-500 md:flex">
            <IconInbox size={42} stroke={1.4} />
            <strong className="text-lg text-slate-900">Select a conversation</strong>Open a thread to
            sync recent messages with the Chrome extension.
          </div>
        )}
      </div>
    </main>
  );
}
