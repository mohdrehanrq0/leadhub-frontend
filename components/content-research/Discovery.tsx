'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, ChartNoAxesColumn, Lightbulb } from 'lucide-react';
import api from '@/lib/api';
import { GeminiReport } from './GeminiReport';
import { ResearchComposer } from './InsightPanel';

type Platform = 'linkedin' | 'x';
type Post = {
  automatic: boolean;
  capturedAt: string | null;
  id: string;
  topic: string;
  format: string;
  title: string;
  url: string | null;
  publishedAt: string | null;
  metrics: Record<string, number | null> | null;
  score: number | null;
};
type Lesson = { label: string; average: number; count: number };
type Report = {
  sync: {
    enabled: boolean;
    lastSuccess?: number;
    lastCheck?: number;
    status?: string;
  };
  posts: Post[];
  baseline: number | null;
  measured: number;
  topics: Lesson[];
  formats: Lesson[];
  topicsScanned: number;
  opportunities: {
    kind: 'gap' | 'follow-up';
    topic: string;
    angle: string;
    creators: number;
    mentions: number;
    samples: number;
    average: number | null;
    examples: {
      id: string;
      url: string | null;
      creator: string;
      topic: string;
    }[];
  }[];
};
const card =
  'min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5';
const control =
  'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium aria-pressed:border-blue-600 aria-pressed:bg-blue-50 aria-pressed:text-blue-700';
const field =
  'mt-1 block w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900';
const num = (n: number | null) => (n === null ? '—' : n.toFixed(1));
function LinkOut({ url }: { url: string | null }) {
  return url && /^https?:\/\//i.test(url) ? (
    <a
      className="inline-flex text-blue-600"
      aria-label="View original post"
      target="_blank"
      rel="noopener noreferrer"
      href={url}
    >
      <ArrowUpRight size={16} />
    </a>
  ) : null;
}
function ResultForm({
  post,
  platform,
  reload,
}: {
  post: Post;
  platform: Platform;
  reload: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSaving(true);
    setError(false);
    try {
      await api.post('/api/content-research/studio/performance', {
        platform,
        id: post.id,
        topic: f.get('topic'),
        format: f.get('format'),
        metrics: {
          likes: Number(f.get('likes')),
          comments: Number(f.get('comments')),
          reposts: Number(f.get('reposts')),
          impressions: f.get('impressions')
            ? Number(f.get('impressions'))
            : null,
        },
      });
      reload();
    } catch {
      setError(true);
      setSaving(false);
    }
  }
  const m = post.metrics;
  return (
    <details className="border-t border-slate-100 py-3">
      <summary className="cursor-pointer text-sm font-medium">
        <span className="float-right ml-2 text-blue-700">
          {post.score === null
            ? 'Add results'
            : num(post.score) + ' pts · Edit'}
        </span>
        {post.title.slice(0, 95)} <LinkOut url={post.url} />
        <span className="mt-1 block text-xs text-slate-500">
          {post.publishedAt
            ? new Date(post.publishedAt).toLocaleDateString()
            : ''}{' '}
          {post.capturedAt && (
            <span>
              {' '}
              · {post.automatic ? 'Extension' : 'Recorded'}{' '}
              {new Date(post.capturedAt).toLocaleString()}
            </span>
          )}
          · {post.format} {post.topic && ' · ' + post.topic}
        </span>
        {m && (
          <span className="mt-1 block text-xs text-slate-700">
            {(
              [
                [m.likes ?? m.reactions, platform === 'x' ? 'likes' : 'reactions'],
                [m.comments ?? m.replies, platform === 'x' ? 'replies' : 'comments'],
                [m.reposts ?? m.shares, 'reposts'],
                [m.impressions, platform === 'x' ? 'views' : 'impressions'],
              ] as const
            )
              .map(([n, label]) => (n == null ? '—' : n.toLocaleString()) + ' ' + label)
              .join(' · ')}
          </span>
        )}
      </summary>
      <form
        onSubmit={submit}
        className="mt-4 grid grid-cols-2 gap-3 text-xs font-medium text-slate-600 sm:grid-cols-4"
      >
        <label className="col-span-2">
          Topic
          <input
            name="topic"
            required
            pattern=".*\S.*"
            maxLength={180}
            defaultValue={post.topic.slice(0, 180)}
            placeholder="e.g. Cold email"
            className={field}
          />
        </label>
        <label className="col-span-2">
          Format
          <input
            name="format"
            required
            pattern=".*\S.*"
            maxLength={100}
            defaultValue={post.format}
            placeholder="e.g. Case study"
            className={field}
          />
        </label>
        {(
          [
            [
              'likes',
              platform === 'x' ? 'Likes' : 'Reactions',
              m?.likes ?? m?.reactions,
            ],
            [
              'comments',
              platform === 'x' ? 'Replies' : 'Comments',
              m?.comments ?? m?.replies,
            ],
            ['reposts', 'Reposts', m?.reposts ?? m?.shares],
            ['impressions', 'Impressions (optional)', m?.impressions],
          ] as const
        ).map(([key, label, value]) => (
          <label key={key}>
            {label}
            <input
              type="number"
              name={key}
              min={0}
              required={key !== 'impressions'}
              defaultValue={value ?? ''}
              className={field}
            />
          </label>
        ))}
        <div className="col-span-full flex items-center gap-4">
          <button
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save results'}
          </button>
          {error && (
            <span role="alert">
              Could not save results. Check your entries and try again.
            </span>
          )}
        </div>
      </form>
    </details>
  );
}
function Lessons({
  label,
  items,
  report,
}: {
  label: string;
  items: Lesson[];
  report: Report;
}) {
  return (
    <section className={card}>
      <h3 className="mb-3 font-semibold">{label}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">
          Record results below to compare performance.
        </p>
      ) : (
        items.slice(0, 6).map((i) => (
          <div key={i.label} className="mb-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="break-words">{i.label}</span>
              <b className="shrink-0">{num(i.average)} pts</b>
            </div>
            <div className="my-1 h-1 rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-500"
                style={{
                  width: (i.average / (items[0].average || 1)) * 100 + '%',
                }}
              />
            </div>
            <p className="text-xs text-slate-500">
              {i.count} {i.count === 1 ? 'post' : 'posts'} ·{' '}
              {i.count < 2 || report.measured < 3
                ? 'Early signal'
                : i.average > (report.baseline ?? 0)
                  ? 'Above average · Try another example'
                  : i.average === report.baseline
                    ? 'At average'
                    : 'Below average · Test a different angle'}
            </p>
          </div>
        ))
      )}
    </section>
  );
}
function AutoSync({
  platform,
  sync,
  reload,
}: {
  platform: Platform;
  sync: Report['sync'];
  reload: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const status: Record<string, string> = {
    waiting: 'Waiting for an idle extension and an eligible post.',
    checking: 'Checking a post…',
    read: 'Post checked.',
    partial:
      'Some counts were unavailable. Only complete results affect recommendations.',
    unavailable: 'No readable counts. Check the post and your sign-in.',
    interrupted:
      'Check interrupted. The extension will retry on a later cycle.',
    signed_out: 'Sign in to this platform in Chrome to resume.',
  };
  return (
    <section className={card + ' space-y-3 text-sm'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">
          Automatic engagement sync · {platform === 'x' ? 'X' : 'LinkedIn'}
        </h3>
        <button
          className={control+' aria-checked:bg-blue-600 aria-checked:text-white'}
          type="button"
          role="switch"
          aria-label="Automatic engagement sync"
          aria-checked={sync.enabled}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setFailed(false);
            try {
              await api.post('/api/content-research/studio/engagement-sync', {
                platform,
                enabled: !sync.enabled,
              });
              reload();
            } catch {
              setFailed(true);
              setBusy(false);
            }
          }}
        >
          {busy ? 'Saving…' : sync.enabled ? 'On' : 'Off'}
        </button>
      </div>
      <p className="text-slate-600">
        The connected Chrome extension checks posts published through GrowSeeker in
        the last 30 days. It opens one inactive tab at a time and saves visible
        counts for this workspace. Keep Chrome open and signed in. Each post is
        checked at most twice a day.
      </p>
      {sync.enabled && (
        <div
          className="space-y-1 rounded-xl bg-blue-50 p-3 text-blue-900"
          role="status"
        >
          <p>{status[sync.status || 'waiting']}</p>
          <p className="text-xs">
            Last check ·{' '}
            {sync.lastCheck
              ? new Date(sync.lastCheck).toLocaleString()
              : 'Pending'}{' '}
            <br />
            Last complete result ·{' '}
            {sync.lastSuccess
              ? new Date(sync.lastSuccess).toLocaleString()
              : 'Pending'}
          </p>
          <button
            type="button"
            className="text-xs font-semibold underline"
            onClick={reload}
          >
            Refresh results
          </button>
        </div>
      )}
      {failed && <p role="alert">Could not change sync settings. Try again.</p>}
    </section>
  );
}
export function Discovery() {
  const [platform, setPlatform] = useState<Platform>('linkedin');
  const [view, setView] = useState<'gap' | 'follow-up' | 'results'>('gap');
  const [state, setState] = useState<Report | 'error' | null>(null);
  const [version, setVersion] = useState(0);
  const [saved, setSaved] = useState(false);
  const [query, setQuery] = useState('');
  function reload() {
    setState(null);
    setVersion((n) => n + 1);
  }
  useEffect(() => {
    let current = true;
    api
      .get('/api/content-research/studio/discovery', { params: { platform } })
      .then(({ data }) => {
        if (current) setState(data.data);
      })
      .catch(() => {
        if (current) setState('error');
      });
    return () => {
      current = false;
    };
  }, [platform, version]);
  const report = state === 'error' ? null : state;
  const ideas = report?.opportunities.filter((o) => o.kind === view) ?? [];
  const posts =
    report?.posts.filter((p) =>
      [p.title, p.topic, p.format]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    ) ?? [];
  return (
    <div className="space-y-5 py-6 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Lightbulb className="text-blue-600" />
          Content opportunities
        </h2>
        <div className="flex gap-2">
          {(['linkedin', 'x'] as const).map((p) => (
            <button
              type="button"
              key={p}
              aria-pressed={p === platform}
              className={control}
              onClick={() => {
                if (p !== platform) {
                  setPlatform(p);
                  setSaved(false);
                  setQuery('');
                  setState(null);
                }
              }}
            >
              {p === 'x' ? 'X' : 'LinkedIn'}
            </button>
          ))}
        </div>
      </div>
      {state === 'error' ? (
        <button type="button" className={control} onClick={reload}>
          Unable to load opportunities. Retry
        </button>
      ) : !report ? (
        <p role="status">Comparing research with published posts…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Topics reviewed', report.topicsScanned],
              ['Published posts', report.posts.length],
              ['With results', report.measured],
              ['Average points', num(report.baseline)],
            ].map(([k, v]) => (
              <div
                className="rounded-xl border border-blue-100 bg-blue-50/50 p-4"
                key={k}
              >
                <p className="text-xs text-slate-600">{k}</p>
                <p className="mt-1 text-2xl font-semibold">{v}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['gap', 'Potential gaps'],
                ['follow-up', 'Follow-ups'],
                ['results', 'Your performance'],
              ] as const
            ).map(([id, label]) => (
              <button
                type="button"
                className={control}
                key={id}
                aria-pressed={view === id}
                onClick={() => setView(id)}
              >
                {label}
              </button>
            ))}
          </div>
          {view === 'results' ? (
            <>
              <AutoSync
                key={platform}
                platform={platform}
                sync={report.sync}
                reload={() => {
                  setSaved(false);
                  reload();
                }}
              />
              <p className="text-sm text-slate-600">
                You can also enter cumulative results from the platform at a
                similar post age. Each reaction earns 1 point, a comment or
                reply 3 and a repost 2. Only the latest complete figures count
                once per post. Impressions are optional and do not affect
                scores.
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <Lessons
                  label="Topics by average points"
                  items={report.topics}
                  report={report}
                />
                <Lessons
                  label="Formats by average points"
                  items={report.formats}
                  report={report}
                />
              </div>
              <section className={card}>
                <h3 className="mb-4 flex items-center gap-2 font-semibold">
                  <ChartNoAxesColumn size={18} />
                  Published in GrowSeeker
                </h3>
                {saved && (
                  <p role="status" className="mb-2 text-sm text-emerald-700">
                    Results saved. Recommendations updated.
                  </p>
                )}
                <input
                  type="search"
                  className={field + ' mb-3'}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search published posts"
                  placeholder="Search posts, topics or formats"
                />
                {!posts.length && (
                  <p className="text-sm text-slate-500">
                    {report.posts.length
                      ? 'No matching posts.'
                      : 'Publish a post on this platform through GrowSeeker to track its results.'}
                  </p>
                )}
                {posts.map((p) => (
                  <ResultForm
                    key={p.id}
                    platform={platform}
                    post={p}
                    reload={() => {
                      setSaved(true);
                      reload();
                    }}
                  />
                ))}
              </section>
            </>
          ) : (
            <>
              <GeminiReport platform={platform} kind={view}/>
              <h3 className="font-semibold">Local topic matches</h3>
              <p className="text-sm text-slate-600">
                {view === 'gap'
                  ? 'These research topics have no matching phrase in your latest 200 published posts, titles, tags or recorded topics. Related wording may be missed.'
                  : 'At least two posts on this topic averaged above your platform baseline, based on at least three measured posts.'}{' '}
                Ranked by creator count, then mentions.
              </p>
              {!ideas.length && (
                <div className={card}>
                  {!report.topicsScanned
                    ? 'Sync business posts in Profiles to discover topics.'
                    : view === 'gap'
                      ? 'No uncovered topics in the current research sample.'
                      : 'No qualifying follow-ups yet. Add more results in Your performance.'}
                </div>
              )}
              <div className="grid items-start gap-4 lg:grid-cols-2">
                {ideas.map((o) => (
                  <section
                    key={o.kind + o.topic}
                    className={card + ' space-y-3 text-sm'}
                  >
                    <p className="text-xs font-medium text-blue-700">
                      {o.creators} creator{o.creators !== 1 ? 's' : ''} ·{' '}
                      {o.mentions} research post{o.mentions !== 1 ? 's' : ''}
                    </p>
                    <h3 className="break-words text-lg font-semibold">
                      {o.topic}
                    </h3>
                    {o.average !== null && (
                      <p className="text-emerald-700">
                        {num(o.average)} average points across {o.samples} posts
                        vs {num(report.baseline)} overall
                      </p>
                    )}
                    <p>{o.angle}</p>
                    <details>
                      <summary className="cursor-pointer font-medium text-slate-600">
                        Draft sources ({o.examples.length})
                      </summary>
                      {o.examples.map((s) => (
                        <p key={s.id} className="mt-2">
                          {s.creator} · {s.topic} <LinkOut url={s.url} />
                        </p>
                      ))}
                    </details>
                    <details>
                      <summary className="cursor-pointer font-semibold text-blue-700">
                        Write from this opportunity
                      </summary>
                      <div className="mt-4">
                        <ResearchComposer
                          ids={o.examples.map((s) => s.id)}
                          initialAngle={o.angle}
                          initialPlatform={platform}
                        />
                      </div>
                    </details>
                  </section>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
