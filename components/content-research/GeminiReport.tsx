'use client';
import { useEffect, useState } from 'react';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import api from '@/lib/api';
import { ResearchComposer } from './InsightPanel';

type Item = {
  title: string;
  reason: string;
  action: string;
  sources: {
    id: string;
    url: string | null;
    creator: string;
    relative?: { points: number; median: number; samples: number };
    day: string;
    likes: number | null;
    comments: number | null;
    reposts: number | null;
  }[];
};
type Summary = {
  model: string;
  profiles: number;
  sampled: number;
  available: number;
  cached?: boolean;
  tokens?: number;
  createdAt?: string;
  report: null | {
    patterns: Item[];
    opportunities: (Item & { platform: 'linkedin' | 'x' | 'both'; kind: 'gap' | 'follow-up' })[];
  };
};
async function load(generate: boolean): Promise<Summary> {
  const result = await api.post(
    '/api/content-research/studio/gemini-report',
    { generate },
    { timeout: 105000 },
  );
  return result.data.data;
}
export function GeminiReport({
  platform,
  kind,
}: {
  platform?: 'linkedin' | 'x';
  kind?: 'gap' | 'follow-up';
}) {
  const [data, setData] = useState<Summary>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    load(false)
      .then((summary) => {
        if (live) setData(summary);
      })
      .catch(() => {
        if (live) setError('Unable to load the saved report.');
      });
    return () => {
      live = false;
    };
  }, []);
  async function request() {
    setBusy(true);
    setError('');
    try {
      setData(await load(!!data?.sampled));
    } catch (e) {
      setError(
        (e as { response?: { data?: { message?: string } } }).response?.data?.message ||
          'The report is unavailable. Local results are still available.',
      );
    } finally {
      setBusy(false);
    }
  }
  const items: Item[] = platform
    ? (data?.report?.opportunities.filter(
        (o) => o.kind === kind && (o.platform === platform || o.platform === 'both'),
      ) ?? [])
    : (data?.report?.patterns ?? []);
  return (
    <section className="space-y-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-4 text-sm text-slate-800 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Sparkles size={18} className="text-indigo-600" />
            Gemini · {platform ? 'Content opportunities' : 'Creator patterns'}
          </h3>
          {data && (
            <p className="mt-1 text-xs text-slate-600">
              {data.profiles} eligible profiles · {data.sampled} of {data.available} posts · {data.model}
            </p>
          )}
        </div>
        {!data?.report && (data || error) && (
          <button
            type="button"
            disabled={busy}
            onClick={request}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? 'Checking…' : error || !data?.sampled ? 'Check again' : 'Generate shared report'}
          </button>
        )}
      </div>
      {!data && !error && <p role="status">Checking for a saved report…</p>}
      {data && !data.report && (
        <p>
          {!data.sampled
            ? 'Sync profiles with eligible post text and research permissions to get started.'
            : 'One Gemini request covers Patterns and Opportunities for both platforms. It includes selected creator excerpts, engagement, your About you text and recent published post summaries. API usage may incur charges. Unchanged results are reused for 24 hours.'}
        </p>
      )}
      {busy && <p role="status">Checking the shared report. Large watchlists can take a minute.</p>}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {data?.report && (
        <>
          <p className="text-xs text-slate-600">
            {data.cached ? 'Saved report' : 'Generated'} · {new Date(data.createdAt!).toLocaleString()}{' '}
            {data.tokens ? ' · ' + data.tokens.toLocaleString() + ' tokens' : ''} · Recent and
            high-engagement examples from each eligible creator
          </p>
          {!items.length && (
            <p>
              {platform
                ? 'No supported suggestions for this filter. Check the other platform or switch between gaps and follow-ups.'
                : 'No shared pattern with evidence from two distinct creators. Try syncing more profiles.'}
            </p>
          )}
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {items.map((item, index) => (
              <article
                className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4 [overflow-wrap:anywhere]"
                key={item.title + index}
              >
                <h4 className="text-base font-semibold">{item.title}</h4>
                <p className="leading-relaxed">{item.reason}</p>
                <p className="rounded-lg bg-indigo-50 p-3 text-indigo-950">{item.action}</p>
                <details>
                  <summary className="cursor-pointer font-medium">
                    Check evidence ({item.sources.length})
                  </summary>
                  {item.sources.map((p) => (
                    <div key={p.id} className="mt-2 border-t pt-2">
                      {p.url && /^https?:\/\//i.test(p.url) ? (
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href={p.url}
                          className="inline-flex items-center gap-1 font-medium text-blue-700"
                        >
                          {p.creator}
                          <ArrowUpRight size={14} />
                        </a>
                      ) : (
                        p.creator
                      )}
                      <p className="text-xs text-slate-500">
                        {p.relative && (
                          <span className="block font-medium text-indigo-800">
                            {p.relative.points} pts · creator median {p.relative.median} across{' '}
                            {p.relative.samples} posts
                          </span>
                        )}
                        {p.day} · {p.likes ?? '—'} likes · {p.comments ?? '—'} comments ·{' '}
                        {p.reposts ?? '—'} reposts
                      </p>
                    </div>
                  ))}
                </details>
                <details>
                  <summary className="cursor-pointer font-semibold text-indigo-700">
                    Prepare writing brief
                  </summary>
                  <div className="mt-4">
                    <ResearchComposer
                      ids={item.sources.map((p) => p.id)}
                      initialPlatform={platform}
                      initialAngle={item.action}
                    />
                  </div>
                </details>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
