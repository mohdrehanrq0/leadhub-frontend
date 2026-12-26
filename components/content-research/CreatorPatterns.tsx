'use client';
import { useState, useEffect } from 'react';
import { Layers, ArrowUpRight } from 'lucide-react';
import api from '@/lib/api';
import {
  analyzeStudioPost,
  type PostInsights,
  type StudioProfileDetail,
} from '@/lib/content-research';
import { GeminiReport } from './GeminiReport';
import { ResearchComposer } from './InsightPanel';

type Source = {
  id: string;
  creator: string;
  topic: string;
  url: string | null;
};
type Context = {
  posts_analyzed: number;
  method: string;
  patterns: {
    dimension: string;
    label: string;
    creator_count: number;
    post_count: number;
    post_ids: string[];
  }[];
  sources: Source[];
};
const button =
  'rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50';
const panel =
  'space-y-3 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 text-sm text-slate-800';
export function SelectionDraft({
  posts,
  onAnalysis,
}: {
  posts: StudioProfileDetail['posts'];
  onAnalysis: (id: string, a: PostInsights) => void;
}) {
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);
  const missing = posts.filter((p) => !p.semanticAnalysis);
  if (!posts.length) return null;
  return (
    <details className={panel}>
      <summary className="cursor-pointer font-semibold text-blue-700">
        Write from {posts.length} selected{' '}
        {posts.length === 1 ? 'post' : 'posts'}
      </summary>
      {posts.length > 5 ? (
        <p>
          Choose up to five posts for a draft. CSV export still supports larger
          selections.
        </p>
      ) : (
        <>
          <ul className="list-inside list-disc">
            {posts.map((p) => (
              <li className="truncate" key={p.id}>
                {p.semanticAnalysis?.topic ||
                  p.bodyText ||
                  p.abstractSummary ||
                  'No source text'}
              </li>
            ))}
          </ul>
          {missing.length ? (
            <>
              <button
                type="button"
                disabled={working}
                className={button}
                onClick={async () => {
                  setWorking(true);
                  setFailed(false);
                  try {
                    for (const p of missing)
                      onAnalysis(p.id, await analyzeStudioPost(p.id));
                  } catch {
                    setFailed(true);
                  } finally {
                    setWorking(false);
                  }
                }}
              >
                {working
                  ? 'Analyzing…'
                  : 'Check remaining posts (' + missing.length + ')'}
              </button>
              {failed && (
                <p role="alert">
                  Check the source text and permissions, then retry or deselect
                  the unavailable post.
                </p>
              )}
            </>
          ) : (
            <ResearchComposer
              key={posts.map((p) => p.id).join()}
              ids={posts.map((p) => p.id)}
            />
          )}
        </>
      )}
    </details>
  );
}

export function CreatorPatterns() {
  const [data, setData] = useState<Context>();
  const [retry, setRetry] = useState(0);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    api
      .get('/api/content-research/studio/patterns')
      .then((r) => {
        if (active) setData(r.data.data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [retry]);
  if (failed)
    return (
      <div role="alert">
        Could not load patterns.{' '}
        <button
          type="button"
          className={button}
          onClick={() => {
            setFailed(false);
            setRetry((v) => v + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  if (!data)
    return (
      <p role="status" className="py-6">
        Comparing creators…
      </p>
    );
  const byId = new Map(data.sources.map((s) => [s.id, s]));
  return (
    <div className="space-y-5 py-6">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Layers size={20} className="text-blue-600" />
          Across creators
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          {data.posts_analyzed} posts reviewed locally from up to 500 recent
          posts. {data.method}
        </p>
      </div>
      <GeminiReport/>
      <h3 className="font-semibold">Local pattern matches</h3>
      {selected.length > 0 && (
        <div className={panel}>
          <h3 className="font-semibold">
            Draft from {selected.length} of 5 sources
          </h3>
          <ul>
            {selected.map((id) => (
              <li key={id}>
                {byId.get(id)?.creator} · {byId.get(id)?.topic}
              </li>
            ))}
          </ul>
          <ResearchComposer key={selected.join()} ids={selected} />
        </div>
      )}
      {!data.patterns.length && (
        <p className={panel}>
          No shared patterns yet. Sync posts from at least two creators in
          Profiles, then return here.
        </p>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {data.patterns.map((p) => (
          <details
            key={p.dimension + p.label}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <summary className="cursor-pointer text-sm font-semibold text-blue-700">
              {p.dimension}
              <span className="mt-1 block break-words text-lg text-slate-900">
                {p.label}
              </span>
              <span className="block text-xs font-normal text-slate-500">
                {p.creator_count} creators · {p.post_count} posts
              </span>
            </summary>
            <p className="my-3 text-xs text-slate-600">
              Select sources for the draft above. Changing sources resets the
              draft.
            </p>
            <div className="max-h-72 overflow-auto">
              {p.post_ids.map((id) => {
                const s = byId.get(id);
                if (!s) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 border-t py-3 text-sm"
                  >
                    <label className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={selected.includes(id)}
                        disabled={
                          !selected.includes(id) && selected.length >= 5
                        }
                        onChange={(e) =>
                          setSelected(
                            e.target.checked
                              ? [...selected, id]
                              : selected.filter((v) => v !== id),
                          )
                        }
                      />
                      <span>
                        <b>{s.creator}</b>
                        <br />
                        {s.topic}
                      </span>
                    </label>
                    {s.url && /^https?:\/\//i.test(s.url) && (
                      <a
                        aria-label="Open source post"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={s.url}
                      >
                        <ArrowUpRight size={18} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
