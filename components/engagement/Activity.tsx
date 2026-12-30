import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { base, type Post, type State } from './data';

type Kind = 'sent' | 'received' | 'failed';
type Report = {
  counts: Record<Kind | 'total', number>;
  items: Array<{
    id: string;
    post_id: string;
    author: string;
    body: string;
    reply?: string;
    draft?: string;
    error?: string;
    automatic: boolean;
    stamp: string;
    platform: string;
  }>;
};
export function Activity({ data }: { data: State }) {
  const today = data.now.slice(0, 10);
  const [picked, pick] = useState('');
  const day = picked || today;
  const [kind, choose] = useState<Kind>('sent');
  const [open, show] = useState(false);
  const [page, go] = useState(0);
  const [result, set] = useState<{ key: string; report?: Report }>();
  const key = day + kind + page;
  useEffect(() => {
    let live = true;
    api
      .post(base + '/activity', { day, kind, page })
      .then((r) => {
        if (live) set({ key, report: r.data.data });
      })
      .catch(() => {
        if (live) set({ key });
      });
    return () => {
      live = false;
    };
  }, [day, kind, page, key, data.now]);
  const report = result?.key === key ? result.report : undefined;
  const { usage, settings: p } = data;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 text-xs">
        <div className="flex items-center gap-2">
          <strong>Daily activity</strong>
          <input
            className="rounded-md border border-slate-200 p-1"
            aria-label="Activity date UTC"
            type="date"
            max={today}
            value={day}
            onChange={(e) => {
              if (e.target.value <= today) {
                pick(e.target.value);
                go(0);
                show(true);
              }
            }}
          />{' '}
          UTC
          {day !== today && (
            <button
              className="text-blue-700"
              onClick={() => {
                pick('');
                go(0);
              }}
            >
              Today
            </button>
          )}
        </div>
        <span>
          Auto slots today{' '}
          <b>
            {usage.automatic}/{p.autoLimit}
          </b>{' '}
          ·{' '}
          {usage.automatic >= p.autoLimit
            ? 'Limit reached · resets 00:00 UTC'
            : 'Includes pending confirmations'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {(
          [
            ['received', 'Incoming', 'bg-blue-50 text-blue-800'],
            ['sent', 'Replies sent', 'bg-emerald-50 text-emerald-800'],
            ['failed', 'Unresolved failures', 'bg-rose-50 text-rose-800'],
          ] as const
        ).map(([k, label, color]) => (
          <button
            key={k}
            aria-expanded={open && kind === k}
            className={
              'flex items-center justify-between gap-1 rounded-lg px-3 py-2 text-left text-xs font-medium hover:brightness-95 ' +
              color +
              (open && kind === k ? ' ring-1 ring-inset' : '')
            }
            onClick={() => {
              go(0);
              choose(k);
              show(!open || kind !== k);
            }}
          >
            {label} {open && kind === k ? '−' : '+'}
            <strong className="text-lg">{report?.counts[k] ?? '–'}</strong>
          </button>
        ))}
        <div className="flex items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-xs text-white">
          All-time sent<strong className="text-lg">{report?.counts.total ?? '–'}</strong>
        </div>
      </div>
      {result?.key === key && !report && <p role="alert">Activity unavailable. Retrying on refresh.</p>}
      {open && report && (
        <div className="p-2">
          <div className="flex items-center justify-between py-2 text-xs text-slate-600">
            {kind === 'received'
              ? 'First added to your inbox'
              : kind === 'failed'
                ? 'Draft or reply still failed, by last update'
                : 'Sent or manually confirmed'}{' '}
            · UTC
            <button onClick={() => show(false)}>Close ×</button>
          </div>
          <div className="max-h-72 overflow-auto">
            {report.items.map((i) => (
              <article key={i.id} className="border-t border-slate-100 py-3 break-words">
                <div className="text-xs text-slate-500">
                  <b className="text-slate-900">{i.author}</b> · {i.platform} ·{' '}
                  {new Date(i.stamp).toISOString().slice(11, 16)}{' '}
                  {kind === 'sent' && (i.automatic ? '· Auto' : '· Manual')}
                </div>
                <p className="text-slate-600">{i.body}</p>
                {kind === 'sent' && (
                  <p className="whitespace-pre-wrap font-medium text-emerald-800">↳ {i.reply}</p>
                )}
                {kind === 'failed' && <p className="text-rose-700">{i.error}</p>}
              </article>
            ))}
            {!report.items.length && <p>No matching activity for this date.</p>}
          </div>
          {(page > 0 || report.counts[kind] > 25) && (
            <div className="flex justify-between text-blue-700">
              <button disabled={!page} onClick={() => go(page - 1)}>
                Previous
              </button>
              {page + 1}
              <button disabled={(page + 1) * 25 >= report.counts[kind]} onClick={() => go(page + 1)}>
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function Insights({ post }: { post: Post }) {
  const m = post.metrics;
  if (post.platform !== 'linkedin') return null;
  if (!m)
    return (
      <p className="text-xs text-slate-500">
        Post metrics are unavailable until LinkedIn shows them during a scan.
      </p>
    );
  const fields = {
    impressions: 'Impressions',
    reached: 'Members reached',
    inside: 'In network',
    outside: 'Out of network',
    viewers: 'Profile views',
    followers: 'New followers',
    likes: 'Reactions',
    comments: 'Comments',
    reposts: 'Reposts',
    saves: 'Saves',
    sends: 'Sends',
    engagement: 'Total engagements',
  };
  const interactions = ['likes', 'comments', 'reposts'].every((k) => m[k] != null)
    ? m.likes + m.comments + m.reposts
    : null;
  return (
    <details className="rounded-xl bg-blue-50 p-3 text-xs text-blue-950">
      <summary className="cursor-pointer font-semibold">
        Post analytics · {new Date(m.observed).toLocaleString()}
      </summary>
      <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Object.entries(fields).map(([k, label]) => (
          <div key={k}>
            <dt>{label}</dt>
            <dd className="text-base font-bold">
              {m[k] == null
                ? '—'
                : m[k].toLocaleString() + (['inside', 'outside'].includes(k) ? '%' : '')}
            </dd>
          </div>
        ))}
      </dl>
      {interactions != null && (
        <p>{interactions.toLocaleString()} reactions, comments and reposts combined</p>
      )}
      <p>— LinkedIn didn’t show a readable value on this scan.</p>
    </details>
  );
}
