'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconExternalLink,
  IconEye,
  IconHeart,
  IconMessageCircle,
  IconQuote,
  IconRepeat,
  IconSearch,
  IconSparkles,
  IconTrash,
} from '@tabler/icons-react';
import { toast } from 'sonner';
import {
  deleteXSavedTweet,
  listXSavedTweets,
  type XSavedTweet,
} from '@/lib/x-content';

export function XSavedTweetsView() {
  const router = useRouter();
  const [tweets, setTweets] = useState<XSavedTweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  const load = useCallback(async (query?: string) => {
    try {
      setLoading(true);
      const data = await listXSavedTweets(query);
      setTweets(data);
    } catch {
      toast.error('Failed to load saved tweets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(q.trim() || undefined), q ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [load, q]);

  const handleDelete = async (id: string) => {
    try {
      await deleteXSavedTweet(id);
      setTweets((prev) => prev.filter((t) => t.id !== id));
      toast.success('Removed saved tweet.');
    } catch {
      toast.error('Could not delete saved tweet.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <IconSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search saved tweets or @handles…"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 focus:border-brand-main focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-xl bg-slate-100" />
      ) : tweets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white py-14 text-center">
          <p className="text-sm font-medium text-slate-700">No saved tweets yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Browse X with the GrowSeeker extension enabled and click <strong>Save</strong> on any tweet to collect inspiration or queue Quote Tweets here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tweets.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {t.authorAvatarUrl ? (
                      <img
                        src={t.authorAvatarUrl}
                        alt={t.authorHandle}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                        {t.authorHandle.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {t.authorName || `@${t.authorHandle}`}
                      </div>
                      <div className="truncate text-xs text-slate-500">@{t.authorHandle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <a
                      href={t.tweetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Open on X"
                    >
                      <IconExternalLink size={15} />
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleDelete(t.id)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete saved tweet"
                    >
                      <IconTrash size={15} />
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                  {t.text || '(Media-only tweet)'}
                </p>

                {t.mediaUrls?.length ? (
                  <div className="mt-3 grid grid-cols-2 gap-1.5">
                    {t.mediaUrls.slice(0, 4).map((url) => (
                      <img
                        key={url}
                        src={url}
                        alt="Tweet media"
                        className="h-28 w-full rounded-lg object-cover border border-slate-100"
                      />
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <IconHeart size={13} /> {t.metrics?.likes ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IconRepeat size={13} /> {t.metrics?.retweets ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IconMessageCircle size={13} /> {t.metrics?.replies ?? 0}
                  </span>
                  {!!t.metrics?.views && (
                    <span className="inline-flex items-center gap-1" title="Views">
                      <IconEye size={13} aria-label="Views" /> {t.metrics.views.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        `/dashboard/x-content/new?quote=${encodeURIComponent(t.tweetUrl)}`,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <IconQuote size={13} /> Quote
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        `/dashboard/x-content/new?draft=${encodeURIComponent(
                          `Inspired by @${t.authorHandle}:\n\n${t.text.slice(0, 180)}`,
                        )}`,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    <IconSparkles size={13} /> Remix
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
