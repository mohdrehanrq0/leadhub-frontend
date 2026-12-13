'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { StudioProfileDetail } from '@/lib/content-research';

type ContentAttr = NonNullable<StudioProfileDetail['posts'][0]['contentAttributes']>[number];

export type ResearchPostView = StudioProfileDetail['posts'][0];

type AuthorView = {
  name: string | null;
  headline: string | null;
  avatarUrl: string | null;
  linkedinUrl: string | null;
};

function formatRelativePostTime(publishedAt: string | null | undefined): string | null {
  if (!publishedAt) return null;
  const t = Date.parse(publishedAt);
  if (!Number.isFinite(t)) return null;
  const sec = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (sec < 60) return 'Just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d`;
  if (day < 28) return `${Math.floor(day / 7)}w`;
  try {
    return new Date(publishedAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: new Date(publishedAt).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  } catch {
    return null;
  }
}

function clipLinkAttributes(text: string, attrs: ContentAttr[] | undefined | null): ContentAttr[] {
  const positioned = attributesWithTextFallback(text, attrs || []);
  return positioned
    .filter((a) => (a.start ?? 0) < text.length)
    .map((a) => {
      const start = a.start ?? 0;
      const len = a.length ?? 0;
      const maxLen = text.length - start;
      return maxLen < len ? { ...a, length: Math.max(0, maxLen) } : a;
    })
    .filter((a) => (a.length ?? 0) > 0);
}

function formatMetric(n: number | null | undefined) {
  if (n == null) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function formatPostBodyText(raw: string | null | undefined): string {
  if (!raw) return '';
  let s = raw.replace(/\r\n/g, '\n');
  s = s.replace(/([.!?])([A-Z])/g, '$1 $2');
  s = s.replace(/([.!?])\s+(\d+\.)/g, '$1\n\n$2');
  s = s.replace(/\n{3,}/g, '\n\n');
  return s.trim();
}

function linkableAttributes(attrs: ContentAttr[] | undefined | null): ContentAttr[] {
  if (!attrs?.length) return [];
  const out: ContentAttr[] = [];
  const seen = new Set<string>();

  for (const a of attrs) {
    if (!a?.hyperlink?.trim()) continue;
    if (a.type === 'HASHTAG') continue;
    const start = a.start ?? null;
    const length = a.length ?? null;
    if (start == null || length == null || length <= 0) continue;
    const key = `${start}:${length}:${a.hyperlink}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...a, start, length });
  }

  out.sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  return out;
}

function attributesWithTextFallback(text: string, attrs: ContentAttr[]): ContentAttr[] {
  const positioned = linkableAttributes(attrs);
  const spans = new Set(positioned.map((a) => `${a.start}:${a.length}`));

  for (const a of attrs) {
    if (!a?.hyperlink?.trim() || a.type === 'HASHTAG') continue;
    if (!a.text?.trim()) continue;
    if (a.start != null && a.length) continue;
    const needle = a.text.trim();
    let from = 0;
    while (from < text.length) {
      const idx = text.indexOf(needle, from);
      if (idx === -1) break;
      const key = `${idx}:${needle.length}`;
      if (!spans.has(key)) {
        spans.add(key);
        positioned.push({
          ...a,
          start: idx,
          length: needle.length,
        });
        break;
      }
      from = idx + needle.length;
    }
  }

  return positioned.sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
}

export function renderPostBodyWithLinks(text: string, attrs: ContentAttr[] | undefined | null): ReactNode {
  const body = formatPostBodyText(text);
  if (!body) return <span className="text-zinc-400">No text captured for this post.</span>;

  const links = attributesWithTextFallback(body, attrs || []);
  if (!links.length) {
    return body;
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;
  links.forEach((a, i) => {
    const start = a.start ?? 0;
    const len = a.length ?? 0;
    const end = start + len;
    if (end <= cursor || start < 0 || len <= 0) return;
    if (start > cursor) nodes.push(body.slice(cursor, start));
    const label = body.slice(start, end) || a.text || 'Link';
    nodes.push(
      <a
        key={`ln-${i}-${start}`}
        href={a.hyperlink!}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-[#0a66c2] hover:underline"
      >
        {label}
      </a>,
    );
    cursor = end;
  });
  if (cursor < body.length) nodes.push(body.slice(cursor));
  return nodes;
}

function CdnImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || ''}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export function resolvePostAuthor(
  post: ResearchPostView,
  profile: StudioProfileDetail['profile'],
  person: { displayName: string | null; headline: string | null; avatarUrl: string | null },
): AuthorView {
  return {
    name: (() => {
      const junk = (s: string | null | undefined) =>
        !s?.trim() || /^(feed post|all activity|posts|recent activity|linkedin)$/i.test(s.trim());
      if (!junk(post.author?.name)) return post.author!.name!;
      if (!junk(person.displayName)) return person.displayName!;
      if (!junk(profile.displayName)) return profile.displayName;
      return post.author?.name || person.displayName || profile.displayName || null;
    })(),
    headline: post.author?.headline || person.headline || null,
    avatarUrl: post.author?.avatarUrl || person.avatarUrl || null,
    linkedinUrl: post.author?.linkedinUrl || profile.profileUrl || null,
  };
}

export type ResearchLinkedInPostCardProps = {
  post: ResearchPostView;
  author: AuthorView;
  defaultExpanded?: boolean;
};

export function ResearchLinkedInPostCard({
  post,
  author,
  defaultExpanded = false,
}: ResearchLinkedInPostCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const bodyRaw = post.bodyText || post.abstractSummary || '';
  const body = formatPostBodyText(bodyRaw);
  const isLong = body.length > 420;
  const bodyDisplay =
    !expanded && isLong ? body.slice(0, 420).replace(/\s+\S*$/, '').trimEnd() : body;
  const bodyForRender = expanded ? body : bodyDisplay;
  const bodyAttrs = clipLinkAttributes(bodyForRender, post.contentAttributes);

  const media = (post.media || []).filter((m) => m.url || m.sourceUrl);
  const images = media.filter(
    (m) =>
      (m.kind || 'image') === 'image' ||
      m.kind === 'gif' ||
      /\.(jpe?g|png|gif|webp)/i.test(m.url || m.sourceUrl || ''),
  );

  const likes = post.metrics.likes ?? post.metrics.reactions;
  const comments = post.metrics.comments;
  const reposts = post.metrics.shares ?? post.metrics.reposts;

  const timeLabel = useMemo(() => {
    if (post.postedAgoText?.trim()) return post.postedAgoText.trim();
    return formatRelativePostTime(post.publishedAt);
  }, [post.postedAgoText, post.publishedAt]);

  const postUrl = post.sourceUrl || post.shareLinkedinUrl || null;

  return (
    <article className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      {post.headerText ? (
        <p className="border-b border-zinc-100 bg-zinc-50 px-4 py-2 text-xs text-zinc-600">
          {post.headerText}
        </p>
      ) : null}

      <header className="flex items-start gap-3 p-4 pb-2">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-zinc-100">
          <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-zinc-600">
            {(author.name || '?').slice(0, 2).toUpperCase()}
          </span>
          {author.avatarUrl ? (
            <CdnImage src={author.avatarUrl} className="relative h-12 w-12 object-cover" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          {author.name ? (
            <p className="truncate text-sm font-semibold leading-snug text-zinc-900">
              {author.linkedinUrl ? (
                <a
                  href={author.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0a66c2] hover:underline"
                >
                  {author.name}
                </a>
              ) : (
                author.name
              )}
            </p>
          ) : null}
          {author.headline ? (
            <p className="line-clamp-1 text-xs leading-snug text-zinc-500">{author.headline}</p>
          ) : null}
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-zinc-500">
            {timeLabel ? (
              <time dateTime={post.publishedAt || undefined}>{timeLabel}</time>
            ) : post.publishedAt ? (
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </time>
            ) : (
              <span>Unknown date</span>
            )}
            <span className="text-zinc-300">·</span>
            <span>
              {formatMetric(likes)} likes · {formatMetric(comments)} comments · {formatMetric(reposts)}{' '}
              shares
            </span>
          </p>
        </div>
        {postUrl ? (
          <a
            href={postUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-xs font-medium text-zinc-500 hover:text-[#0a66c2]"
            title="Open on LinkedIn"
          >
            ↗
          </a>
        ) : null}
      </header>

      <div className="min-w-0 px-4 py-3 text-[14px] leading-[1.45] text-zinc-900">
        <p className="break-words whitespace-pre-wrap [overflow-wrap:anywhere]">
          {renderPostBodyWithLinks(bodyForRender, bodyAttrs)}
          {isLong && !expanded ? (
            <>
              {' '}
              <button
                type="button"
                className="inline font-normal text-zinc-500 hover:text-zinc-800"
                onClick={() => setExpanded(true)}
              >
                …more
              </button>
            </>
          ) : null}
        </p>
        {isLong && expanded ? (
          <button
            type="button"
            className="mt-1 text-sm font-semibold text-zinc-500 hover:text-zinc-800"
            onClick={() => setExpanded(false)}
          >
            Show less
          </button>
        ) : null}
      </div>

      {images.length ? (
        <div className="px-4 pb-3">
          {images.slice(0, 1).map((m, i) => {
            const src = m.url || m.sourceUrl!;
            return (
              <a
                key={i}
                href={postUrl || src}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-md border border-zinc-200 bg-zinc-50"
              >
                <CdnImage src={src} className="max-h-[28rem] w-full object-cover" />
              </a>
            );
          })}
        </div>
      ) : null}

      <footer className="mx-4 flex flex-wrap items-center justify-end gap-2 border-t border-zinc-100 py-2.5 text-xs text-zinc-600">
        {postUrl ? (
          <a
            href={postUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#0a66c2] hover:underline"
          >
            View post
          </a>
        ) : null}
      </footer>
    </article>
  );
}