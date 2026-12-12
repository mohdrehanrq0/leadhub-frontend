'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnOutline, btnPrimary } from '@/components/ui/styles';
import { CONTENT_RESEARCH_UI } from '@/lib/features';
import { cn } from '@/lib/utils';
import {
  attestExtensionSync,
  downloadStudioConnectPack,
  getResearchStudio,
  getStudioProfileDetail,
  getStudioReadiness,
  pasteProfile,
  saveStudioSelfMarkdown,
  syncProfile,
  type ResearchProject,
  type StudioProfileDetail,
  type StudioReadiness,
} from '@/lib/content-research';

type TabId = 'profiles' | 'about';

const DEFAULT_ABOUT_MD = `# About me

## Name


## Positioning


## Voice
- Tone:
- Words I like:
- Words I avoid:

## Audience


## Proof / stories


## CTAs I use

`;

const GATE_SHORT: Record<string, string> = {
  extension_attested: 'Extension',
  self_markdown: 'About you',
  reference_profiles: 'Profiles',
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] || ''}${parts[1]![0] || ''}`.toUpperCase();
}

function personFields(raw: Record<string, unknown> | undefined) {
  const p = raw || {};
  const str = (k: string) => {
    const v = p[k];
    return typeof v === 'string' && v.trim() ? v.trim() : null;
  };
  const displayName = str('displayName') || str('fullName') || str('name');
  const headline = str('headline') || str('bio');
  const location = str('location');
  const about = str('about') || str('summary') || str('bio');
  const avatarUrl = str('avatarUrl');
  return {
    displayName,
    headline,
    location,
    about,
    avatarUrl,
    handle: str('handle') || str('publicIdentifier'),
    website: str('website'),
    followersText: str('followersText'),
    followingText: str('followingText'),
    hasAny: Boolean(displayName || headline || location || about || avatarUrl),
  };
}

function formatMetric(n: number | null | undefined) {
  if (n == null) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export default function ResearchStudioPage() {
  const [studio, setStudio] = useState<ResearchProject | null>(null);
  const [readiness, setReadiness] = useState<StudioReadiness | null>(null);
  const [tab, setTab] = useState<TabId>('profiles');
  const [loading, setLoading] = useState(true);
  const [profileUrl, setProfileUrl] = useState('');
  const [adding, setAdding] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [profileDetail, setProfileDetail] = useState<StudioProfileDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [aboutMd, setAboutMd] = useState(DEFAULT_ABOUT_MD);
  const [savingAbout, setSavingAbout] = useState(false);

  const reload = useCallback(async () => {
    const s = await getResearchStudio();
    setStudio(s);
    setAboutMd(s.selfMarkdown?.trim() ? s.selfMarkdown : DEFAULT_ABOUT_MD);
    const r = await getStudioReadiness();
    setReadiness(r);
    return { studio: s, readiness: r };
  }, []);

  useEffect(() => {
    if (!CONTENT_RESEARCH_UI) return;
    reload()
      .catch((err) => toast.error(err?.response?.data?.message || 'Failed to load Research Studio'))
      .finally(() => setLoading(false));
  }, [reload]);

  const profiles = useMemo(
    () =>
      (studio?.profiles || []).filter(
        (p) =>
          p.watchlistStatus !== 'removed' &&
          (p.platform === 'linkedin' || p.platform === 'x'),
      ),
    [studio],
  );

  // Default-select first profile whenever the list changes and nothing valid is selected
  useEffect(() => {
    if (!profiles.length) {
      setSelectedProfileId(null);
      return;
    }
    if (!selectedProfileId || !profiles.some((p) => p.id === selectedProfileId)) {
      setSelectedProfileId(profiles[0]!.id);
    }
  }, [profiles, selectedProfileId]);

  useEffect(() => {
    if (!selectedProfileId) {
      setProfileDetail(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);
    getStudioProfileDetail(selectedProfileId)
      .then((d) => {
        if (!cancelled) setProfileDetail(d);
      })
      .catch((err) => {
        if (!cancelled) toast.error(err?.response?.data?.message || 'Failed to load profile');
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedProfileId]);

  if (!CONTENT_RESEARCH_UI) {
    return <div className="p-6 text-sm text-zinc-500">Research Studio is parked.</div>;
  }

  if (loading || !studio) {
    return <div className="p-6 text-sm text-zinc-500">Loading Research Studio…</div>;
  }

  const person = personFields(profileDetail?.profile.personProfile);
  const connectReady = Boolean(readiness?.connectReady);

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 p-6">
      <PageHeader
        title="Research Studio"
        description="Curate LinkedIn/X profiles and your positioning, then Connect for Claude / OpenAI / MCP."
        actions={
          <button
            type="button"
            className={cn(connectReady ? btnPrimary : btnOutline, 'min-w-[7.5rem]')}
            disabled={!connectReady}
            title={
              connectReady
                ? 'Download connection pack'
                : 'Complete Extension, About you, and Profiles first'
            }
            onClick={async () => {
              try {
                await downloadStudioConnectPack(`${studio.slug}-connect.zip`);
                toast.success('Connect pack downloaded');
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Connect failed — finish required steps');
              }
            }}
          >
            Connect
          </button>
        }
      />

      {/* Compact readiness chips — Stitch: no large checklist card */}
      <div className="flex flex-wrap items-center gap-2">
        {(readiness?.gates || []).map((g) => (
          <span
            key={g.id}
            title={g.detail || g.label}
            className={cn(
              'inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium tracking-wide',
              g.complete
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-zinc-200 bg-zinc-50 text-zinc-500',
            )}
          >
            <span aria-hidden>{g.complete ? '✓' : '○'}</span>
            {GATE_SHORT[g.id] || g.label}
          </span>
        ))}
        {!studio.extensionSyncAttestedAt ? (
          <button
            type="button"
            className="text-[12px] font-medium text-brand-main hover:underline"
            onClick={async () => {
              try {
                await attestExtensionSync(studio.id);
                toast.success('Extension attested');
                await reload();
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Attestation failed');
              }
            }}
          >
            Attest extension
          </button>
        ) : null}
      </div>

      {/* Segmented tabs */}
      <div className="flex gap-6 border-b border-zinc-200">
        {(
          [
            ['profiles', 'Profiles'],
            ['about', 'About you'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={cn(
              '-mb-px border-b-2 pb-2.5 text-sm font-medium transition-colors',
              tab === id
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent text-zinc-500 hover:text-zinc-800',
            )}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'profiles' ? (
        <div className="grid gap-0 overflow-hidden rounded-lg border border-zinc-200 bg-white lg:grid-cols-[280px_1fr]">
          {/* Left rail */}
          <aside className="border-b border-zinc-200 bg-zinc-50/60 lg:border-b-0 lg:border-r">
            <form
              className="flex gap-2 border-b border-zinc-200 p-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setAdding(true);
                try {
                  const { profile } = await pasteProfile(studio.id, {
                    profileUrl: profileUrl.trim(),
                  });
                  toast.success('Profile added — fetching up to 200 posts');
                  setProfileUrl('');
                  await reload();
                  setSelectedProfileId(profile.id);
                } catch (err: any) {
                  toast.error(err?.response?.data?.message || 'Add failed');
                } finally {
                  setAdding(false);
                }
              }}
            >
              <input
                className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                placeholder="LinkedIn or X URL"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                required
              />
              <button type="submit" disabled={adding} className={cn(btnPrimary, 'shrink-0 px-3 py-1.5 text-xs')}>
                {adding ? '…' : 'Add'}
              </button>
            </form>

            <ul className="max-h-[min(70vh,640px)] overflow-y-auto">
              {profiles.length === 0 ? (
                <li className="px-4 py-8 text-center text-sm text-zinc-500">
                  Paste a profile URL to start.
                </li>
              ) : (
                profiles.map((p) => {
                  const count = readiness?.profiles.find((r) => r.id === p.id)?.postCount ?? 0;
                  const selected = selectedProfileId === p.id;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedProfileId(p.id)}
                        className={cn(
                          'flex w-full items-center gap-3 border-l-2 px-3 py-3 text-left transition-colors',
                          selected
                            ? 'border-brand-main bg-white'
                            : 'border-transparent hover:bg-white/80',
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                            selected
                              ? 'bg-brand-main text-white'
                              : 'bg-zinc-200 text-zinc-700',
                          )}
                        >
                          {initials(p.displayName)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-zinc-900">
                            {p.displayName}
                          </span>
                          <span className="block text-[11px] capitalize text-zinc-500">
                            {p.platform} · {count} posts
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </aside>

          {/* Main pane */}
          <section className="min-h-[420px] p-5 sm:p-6">
            {detailLoading ? (
              <p className="text-sm text-zinc-500">Loading profile…</p>
            ) : !selectedProfileId || !profileDetail ? (
              <div className="flex h-full min-h-[320px] items-center justify-center">
                <p className="text-sm text-zinc-500">Select a profile to inspect posts and bio.</p>
              </div>
            ) : (
              <div className="space-y-8">
                <header className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
                        {profileDetail.profile.displayName}
                      </h2>
                      <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium capitalize text-zinc-600">
                        {profileDetail.profile.platform}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-500">
                      {profileDetail.postCount} posts scraped
                      <span className="text-zinc-400"> · max 200</span>
                    </p>
                    {profileDetail.profile.profileUrl ? (
                      <a
                        href={profileDetail.profile.profileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block text-sm font-medium text-brand-main hover:underline"
                      >
                        Open profile
                      </a>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className={btnOutline}
                    onClick={async () => {
                      try {
                        await syncProfile(studio.id, profileDetail.profile.id);
                        toast.success('Re-scrape queued');
                        await reload();
                        setProfileDetail(await getStudioProfileDetail(profileDetail.profile.id));
                      } catch (err: any) {
                        toast.error(err?.response?.data?.message || 'Sync failed');
                      }
                    }}
                  >
                    Re-scrape
                  </button>
                </header>

                {/* Readable person card */}
                <div className="flex gap-4 border-b border-zinc-100 pb-6">
                  {person.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={person.avatarUrl}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-sm font-semibold text-zinc-600">
                      {initials(
                        person.displayName || profileDetail.profile.displayName,
                      )}
                    </span>
                  )}
                  <div className="min-w-0 space-y-1">
                    {person.headline ? (
                      <p className="text-sm font-medium text-zinc-800">{person.headline}</p>
                    ) : null}
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-zinc-500">
                      {person.location ? <span>{person.location}</span> : null}
                      {person.handle ? <span>@{person.handle}</span> : null}
                      {person.followersText ? <span>{person.followersText}</span> : null}
                      {person.followingText ? <span>{person.followingText}</span> : null}
                    </div>
                    {person.about && person.about !== person.headline ? (
                      <p className="pt-1 text-sm leading-relaxed text-zinc-600 line-clamp-4">
                        {person.about}
                      </p>
                    ) : null}
                    {!person.hasAny ? (
                      <p className="text-sm text-zinc-400">
                        Person details will appear after the next successful scrape.
                      </p>
                    ) : null}
                    {person.website ? (
                      <a
                        href={person.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs text-brand-main hover:underline"
                      >
                        {person.website}
                      </a>
                    ) : null}
                  </div>
                </div>

                {/* Posts feed */}
                <div>
                  <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                    Posts
                  </h3>
                  {profileDetail.posts.length === 0 ? (
                    <p className="text-sm text-zinc-500">
                      No posts yet. Keep the extension signed in, or Re-scrape.
                    </p>
                  ) : (
                    <div className="divide-y divide-zinc-100">
                      {profileDetail.posts.map((post) => {
                        const media = (post.media || []).filter((m) => m.url || m.sourceUrl);
                        return (
                          <article key={post.id} className="py-5 first:pt-0">
                            <p className="text-xs text-zinc-400">
                              {post.publishedAt
                                ? new Date(post.publishedAt).toLocaleDateString(undefined, {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : 'Unknown date'}
                              <span className="mx-1.5 text-zinc-300">·</span>
                              {formatMetric(post.metrics.likes)} likes
                              <span className="mx-1.5 text-zinc-300">·</span>
                              {formatMetric(post.metrics.comments)} comments
                              <span className="mx-1.5 text-zinc-300">·</span>
                              {formatMetric(post.metrics.reposts)} shares
                            </p>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">
                              {post.bodyText || post.abstractSummary || (
                                <span className="text-zinc-400">No text captured for this post.</span>
                              )}
                            </p>
                            {media.length ? (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {media.slice(0, 4).map((m, i) => {
                                  const src = m.url || m.sourceUrl!;
                                  const isImage =
                                    (m.kind || 'image') === 'image' ||
                                    (m.kind || '') === 'gif' ||
                                    /\.(jpe?g|png|gif|webp)/i.test(src);
                                  return isImage ? (
                                    <a
                                      key={i}
                                      href={src}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="block overflow-hidden rounded-md border border-zinc-200"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={src}
                                        alt=""
                                        className="h-20 w-28 object-cover"
                                      />
                                    </a>
                                  ) : (
                                    <a
                                      key={i}
                                      href={src}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="rounded-md border border-zinc-200 px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-50"
                                    >
                                      {m.kind || 'media'}
                                    </a>
                                  );
                                })}
                              </div>
                            ) : null}
                            {post.sourceUrl ? (
                              <a
                                href={post.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-block text-xs font-medium text-zinc-500 hover:text-brand-main"
                              >
                                View source
                              </a>
                            ) : null}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">About you</h2>
              <p className="text-xs text-zinc-500">
                Markdown — name, voice, positioning, proof. Required for Connect.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="cursor-pointer rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50">
                Upload .md
                <input
                  type="file"
                  accept=".md,text/markdown,text/plain"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    setAboutMd(text);
                    toast.success('MD loaded — save to store');
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                className={btnPrimary}
                disabled={savingAbout}
                onClick={async () => {
                  setSavingAbout(true);
                  try {
                    await saveStudioSelfMarkdown(aboutMd);
                    toast.success('About you saved');
                    await reload();
                  } catch (err: any) {
                    toast.error(err?.response?.data?.message || 'Save failed');
                  } finally {
                    setSavingAbout(false);
                  }
                }}
              >
                {savingAbout ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
          <textarea
            className="min-h-[480px] w-full resize-y border-0 bg-transparent px-5 py-4 font-mono text-[13px] leading-[22px] text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-0"
            value={aboutMd}
            onChange={(e) => setAboutMd(e.target.value)}
            spellCheck={false}
          />
        </div>
      )}
    </div>
  );
}
