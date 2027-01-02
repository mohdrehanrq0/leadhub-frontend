import { platform, type PlatformTracking, type Post, type Retry, type Sweep, type Tracking } from './data';

export const when = (t: number) =>
  new Date(t).toLocaleString(
    undefined,
    new Date(t).toDateString() === new Date().toDateString()
      ? { hour: 'numeric', minute: '2-digit' }
      : { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' },
  );

export const retryLabel = (r: Retry) =>
  r.stopped
    ? r.n >= r.max
      ? `Stopped after ${r.max} retries`
      : 'Stopped'
    : `Retry ${r.n} of ${r.max}` + (r.at ? ' at ' + when(r.at) : ' soon');

export function RetryNote({ retry, onRetry, busy }: { retry: Retry; onRetry?: () => void; busy?: boolean }) {
  return (
    <div
      role="status"
      className={
        'flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs ' +
        (retry.stopped ? 'bg-rose-50 text-rose-900' : 'bg-amber-50 text-amber-900')
      }
    >
      <p className="min-w-0 flex-1">
        <strong>{retryLabel(retry)}</strong> · {retry.error}
      </p>
      {onRetry && (
        <button type="button" className="font-semibold underline disabled:opacity-50" disabled={busy} onClick={onRetry}>
          Retry now
        </button>
      )}
    </div>
  );
}

const reasons: Record<string, string> = {
  new: 'First comment scan queued',
  changed: 'New comments queued',
  safety: 'Routine comment check queued',
  manual: 'Scan queued',
};
/** Server-driven status line. Undefined leaves the older wording in place. */
export function trackingLine(p: Post, now: number) {
  if (!p.tracking) return undefined;
  if (p.retry) return (p.reason === 'analytics' ? 'Analytics · ' : '') + retryLabel(p.retry);
  const next = p.nextCheck ? 'Next check ' + (p.nextCheck > now ? when(p.nextCheck) : 'when free') : '';
  switch (p.tracking) {
    case 'queued':
      return reasons[p.reason ?? ''] ?? 'Scan queued';
    case 'held':
      return 'Paused · resumes ' + (p.nextCheck ? when(p.nextCheck) : 'later');
    case 'pending':
      return 'Waiting for first check';
    case 'fallback':
      return 'Checked individually · ' + next;
    default:
      return next;
  }
}

export function sweepMessage(s: Sweep) {
  if (s.error) return { ok: false, text: `${platform(s.platform)}: ${s.error}` };
  if (s.status === 'interrupted')
    return { ok: false, text: `${platform(s.platform)}: the extension was busy and will try again shortly.` };
  return {
    ok: true,
    text:
      `${platform(s.platform)}: ${s.covered} of ${s.total} posts checked` +
      (s.queued ? `, ${s.queued} queued for comments.` : ', no new comments.'),
  };
}

const states: Record<PlatformTracking['state'], [string, string]> = {
  ok: ['Tracking', 'bg-emerald-50 text-emerald-800'],
  running: ['Checking now', 'bg-blue-50 text-blue-800'],
  pending: ['Waiting for first check', 'bg-slate-100 text-slate-700'],
  paused: ['Paused', 'bg-slate-100 text-slate-700'],
  retrying: ['Retrying', 'bg-amber-50 text-amber-800'],
  rate_limited: ['Rate limited', 'bg-amber-50 text-amber-800'],
  signed_out: ['Signed out', 'bg-rose-50 text-rose-800'],
  blocked: ['Stopped for safety', 'bg-rose-50 text-rose-800'],
  fallback: ['Checking posts one by one', 'bg-amber-50 text-amber-800'],
};

export function TrackingStatus({
  tracking,
  now,
  busy,
  onRetry,
}: {
  tracking?: Tracking;
  now: number;
  busy?: boolean;
  onRetry: (platform: PlatformTracking['platform']) => void;
}) {
  if (!tracking?.enabled || !tracking.platforms.length) return null;
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {tracking.platforms.map((t) => {
        const [label, color] = states[t.state];
        const canRetry = !['rate_limited', 'blocked', 'paused', 'running'].includes(t.state);
        return (
          <section key={t.platform} className="space-y-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-sm text-slate-900">{platform(t.platform)}</strong>
              <span className={'rounded-full px-2 py-0.5 font-medium ' + color}>{label}</span>
            </div>
            <p>
              {t.total
                ? [
                    `${t.covered} of ${t.total} posts covered`,
                    t.queued ? `${t.queued} queued for comments` : '',
                    t.last ? 'Last check ' + when(t.last) : '',
                    t.state !== 'paused' && t.state !== 'running'
                      ? 'Next ' + (t.next && t.next > now ? when(t.next) : 'when free')
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : 'No published posts in this period.'}
            </p>
            {t.error && (
              <p className="flex flex-wrap justify-between gap-2 text-rose-800">
                {t.error}
                {canRetry && (
                  <button className="font-semibold underline" disabled={busy} onClick={() => onRetry(t.platform)}>
                    Retry now
                  </button>
                )}
              </p>
            )}
            {t.retry && !t.error && (
              <RetryNote retry={t.retry} busy={busy} onRetry={canRetry ? () => onRetry(t.platform) : undefined} />
            )}
          </section>
        );
      })}
    </div>
  );
}
