import { useEffect, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '@/lib/api';
import { base, platform, type Platform, type Post, type State } from './data';

type Metrics = Record<string, number>;
const core = ['impressions', 'likes', 'comments', 'reposts'] as const;
const names: Record<Platform, Record<string, string>> = {
  linkedin: {
    impressions: 'Impressions',
    likes: 'Reactions',
    comments: 'Comments',
    reposts: 'Reposts',
    reached: 'Members reached',
    inside: 'In network',
    outside: 'Out of network',
    viewers: 'Profile views',
    followers: 'New followers',
    saves: 'Saves',
    sends: 'Sends',
    engagement: 'Total engagements',
  },
  x: {
    impressions: 'Views',
    likes: 'Likes',
    comments: 'Replies',
    reposts: 'Reposts',
    quotes: 'Quotes',
    saves: 'Bookmarks',
  },
};
const picker = 'rounded-md border border-slate-200 bg-white p-1 text-xs';
const show = (n?: number | null) => (n == null ? '—' : n.toLocaleString());
const percent = (n: number | null) => (n == null ? '—' : (n * 100).toFixed(1) + '%');

const interactions = (m?: Metrics) =>
  m && m.likes != null && m.comments != null && m.reposts != null ? m.likes + m.comments + m.reposts : null;
const rate = (m?: Metrics) => {
  const n = interactions(m);
  return n != null && m && m.impressions > 0 ? n / m.impressions : null;
};

export type PostSort = 'activity' | 'newest' | 'impressions' | 'engagement';
export function SortPosts({ value, onChange }: { value: PostSort; onChange: (v: PostSort) => void }) {
  return (
    <label className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-2 text-xs text-slate-600">
      Sort posts
      <select className={picker} value={value} onChange={(e) => onChange(e.target.value as PostSort)}>
        <option value="activity">Recent activity</option>
        <option value="newest">Newest</option>
        <option value="impressions">Most impressions</option>
        <option value="engagement">Most engagement</option>
      </select>
    </label>
  );
}
export function comparePosts(sort: PostSort, a: Post, b: Post) {
  const score = (p: Post) => {
    const m = p.metrics;
    if (sort === 'newest') return Date.parse(p.published_at || '') || 0;
    if (sort === 'impressions') return m?.impressions ?? -1;
    const known = [m?.likes, m?.comments, m?.reposts].filter((n): n is number => n != null);
    return known.length ? known.reduce((x, y) => x + y, 0) : -1;
  };
  return score(b) - score(a);
}

export function PostCounts({ post }: { post: Post }) {
  const m = post.metrics;
  if (!m) return null;
  return (
    <>
      {core.map(
        (k) => m[k] != null && <span key={k}>{show(m[k]) + ' ' + names[post.platform][k].toLowerCase()}</span>,
      )}
    </>
  );
}

export function Performance({ data }: { data: State }) {
  const [only, choose] = useState<Platform | ''>('');
  const scope = data.xEnabled ? only : '';
  const posts = data.posts.filter((p) => !scope || p.platform === scope);
  const measured = posts.flatMap((p) => (p.metrics ? [p.metrics] : []));
  const labels = names[scope || 'linkedin'];
  let engaged = 0;
  let seen = 0;
  for (const m of measured) {
    if (rate(m) == null) continue;
    engaged += interactions(m)!;
    seen += m.impressions;
  }
  const tiles: [string, string][] = core.map((k) => {
    const known = measured.filter((m) => m[k] != null);
    const label = data.xEnabled && !scope && k === 'likes' ? 'Reactions & likes' : labels[k];
    return [label, show(known.length ? known.reduce((n, m) => n + m[k], 0) : null)];
  });
  tiles.push(['Engagement rate', percent(seen ? engaged / seen : null)]);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 text-xs">
        <div className="flex items-center gap-2">
          <strong>Post performance</strong>
          {data.xEnabled && (
            <select
              aria-label="Platform"
              className={picker}
              value={only}
              onChange={(e) => choose(e.target.value as Platform | '')}
            >
              <option value="">All platforms</option>
              <option value="linkedin">LinkedIn</option>
              <option value="x">X</option>
            </select>
          )}
        </div>
        <span className="text-slate-600">
          {measured.length} of {posts.length} posts measured · Last {data.settings.days} days
        </span>
      </div>
      {measured.length ? (
        <dl className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {tiles.map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600"
              title={
                label === 'Engagement rate'
                  ? 'Reactions, comments and reposts divided by impressions, for posts with all four counts'
                  : undefined
              }
            >
              <dt>{label}</dt>
              <dd className="text-lg font-bold text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="rounded-lg bg-slate-50 px-3 py-3 text-xs text-slate-600">
          {posts.length
            ? 'No post metrics yet. They appear after the extension scans a post.'
            : 'No published posts in this period.'}
        </p>
      )}
    </section>
  );
}

function Trend({ post }: { post: Post }) {
  const [result, set] = useState<{ rows?: Metrics[] }>();
  const [picked, pick] = useState('');
  const observed = post.metrics?.observed;
  useEffect(() => {
    let live = true;
    api
      .get(`${base}/posts/${post.id}/metrics`)
      .then((r) => live && set({ rows: r.data.data }))
      .catch(() => live && set({}));
    return () => {
      live = false;
    };
  }, [post.id, observed]);
  if (!result) return <p className="mt-3">Loading trend…</p>;
  if (!result.rows) return <p className="mt-3" role="alert">Trend unavailable. Reopen to try again.</p>;
  const rows = result.rows;
  const options = core.filter((k) => rows.filter((r) => r[k] != null).length > 1);
  if (!options.length) return <p className="mt-3">The trend appears once this post has two readings.</p>;
  const key = options.find((k) => k === picked) ?? options[0];
  const day = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return (
    <div className="mt-3">
      <select aria-label="Trend metric" className={picker} value={key} onChange={(e) => pick(e.target.value)}>
        {options.map((k) => (
          <option key={k} value={k}>
            {names[post.platform][k]}
          </option>
        ))}
      </select>
      <div className="mt-2 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows.filter((r) => r[key] != null)} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
            <XAxis dataKey="observed" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={day} fontSize={11} />
            <YAxis allowDecimals={false} width={48} fontSize={11} />
            <Tooltip labelFormatter={(t) => new Date(Number(t)).toLocaleString()} />
            <Line dataKey={key} name={names[post.platform][key]} stroke="#1d4ed8" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function Insights({ post }: { post: Post }) {
  const [open, toggle] = useState(false);
  const m = post.metrics;
  if (!m)
    return (
      <p className="mt-2 text-xs text-slate-500">
        Post metrics are unavailable until {platform(post.platform)} shows them during a scan.
      </p>
    );
  const labels = names[post.platform];
  const extras = Object.keys(labels).filter((k) => !(core as readonly string[]).includes(k));
  return (
    <div className="mt-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-950">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {core.map((k) => (
          <div key={k}>
            <dt>{labels[k]}</dt>
            <dd className="text-base font-bold">{show(m[k])}</dd>
          </div>
        ))}
        <div>
          <dt>Engagement rate</dt>
          <dd className="text-base font-bold">{percent(rate(m))}</dd>
        </div>
      </dl>
      <details className="mt-2" onToggle={(e) => toggle(e.currentTarget.open)}>
        <summary className="cursor-pointer font-semibold">
          More analytics · {new Date(m.observed).toLocaleString()}
        </summary>
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {extras.map((k) => (
            <div key={k}>
              <dt>{labels[k]}</dt>
              <dd className="text-base font-bold">
                {show(m[k]) + (m[k] != null && (k === 'inside' || k === 'outside') ? '%' : '')}
              </dd>
            </div>
          ))}
        </dl>
        {open && <Trend post={post} />}
        <p className="mt-2">— means {platform(post.platform)} hasn’t shown this value yet.</p>
      </details>
    </div>
  );
}
