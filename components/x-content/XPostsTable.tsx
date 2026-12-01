'use client';

import Link from 'next/link';
import {
  IconExternalLink,
  IconMessageCircle,
  IconQuote,
  IconStack2,
} from '@tabler/icons-react';
import {
  formatRelativeUpdated,
  statusBadgeClass,
  statusLabel,
} from '@/lib/content-posts';
import type { XPost } from '@/lib/x-content';
import { cn } from '@/lib/utils';

export function XPostsTable({
  posts,
  basePath = '/dashboard/x-content',
  untitledLabel = 'Untitled X post',
  emptyLabel = 'No X posts yet.',
  writeLabel,
  onWrite,
}: {
  posts: XPost[];
  basePath?: string;
  untitledLabel?: string;
  emptyLabel?: string;
  writeLabel?: string;
  onWrite?: () => void;
}) {
  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-14 text-center">
        <p className="text-sm font-medium text-slate-600">{emptyLabel}</p>
        {writeLabel && onWrite ? (
          <button
            type="button"
            onClick={onWrite}
            className="mt-3 rounded-lg bg-brand-main px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            {writeLabel}
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Content</th>
            <th className="px-4 py-3">Format</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Scheduled / Published</th>
            <th className="px-4 py-3 text-right">Updated</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {posts.map((post) => {
            const isThread = post.contentType === 'thread';
            const threadCount = post.threadItems?.length ?? 0;
            const preview =
              post.title?.trim() ||
              (isThread ? post.threadItems?.[0]?.text : post.body)?.slice(0, 120) ||
              untitledLabel;
            const whenIso = post.publishedAt || post.scheduledFor;
            return (
              <tr key={post.id} className="hover:bg-slate-50/80 transition">
                <td className="max-w-md px-4 py-3">
                  <Link
                    href={`${basePath}/${post.id}`}
                    className="block truncate font-medium text-slate-900 hover:text-brand-main"
                  >
                    {preview}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {post.quoteTweetUrl ? (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-700">
                        <IconQuote size={12} /> Quote
                      </span>
                    ) : null}
                    {post.firstReplyText ? (
                      <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                        <IconMessageCircle size={12} /> Auto-reply
                        {post.firstReplyStatus ? ` (${post.firstReplyStatus})` : ''}
                      </span>
                    ) : null}
                    {post.lastError ? (
                      <span className="truncate text-red-600">{post.lastError}</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {post.contentType === 'article' ? (
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">Article</span>
                  ) : isThread ? (
                    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-medium">
                      <IconStack2 size={12} /> Thread ({threadCount})
                    </span>
                  ) : (
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">Post</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
                      statusBadgeClass(post.status),
                    )}
                  >
                    {statusLabel(post.status)}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span>
                      {whenIso
                        ? new Date(whenIso).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })
                        : 'Unplanned'}
                    </span>
                    {post.xTweetUrl ? (
                      <a
                        href={post.xTweetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center text-brand-main hover:underline"
                        title="Open on X"
                      >
                        <IconExternalLink size={13} />
                      </a>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-xs text-slate-500">
                  {formatRelativeUpdated(post.updatedAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
