'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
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
  updateEngagementFilters,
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

function asRecordArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object');
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function personFields(raw: Record<string, unknown> | undefined) {
  const p = raw || {};
  const str = (k: string) => {
    const v = p[k];
    return typeof v === 'string' && v.trim() ? v.trim() : null;
  };
  const num = (k: string) => {
    const v = p[k];
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  };
  const bool = (k: string) => (typeof p[k] === 'boolean' ? (p[k] as boolean) : null);
  const displayName = str('displayName') || str('fullName') || str('name');
  const headline = str('headline') || str('bio');
  const location = str('location');
  const about = str('about') || str('summary') || str('bio');
  const avatarUrl = str('avatarUrl');
  const followerCount = num('followerCount');
  const connectionCount = str('connectionCount');
  const followersText =
    str('followersText') ||
    (followerCount != null ? `${followerCount.toLocaleString()} followers` : null);
  const connectionsText =
    str('followingText') || (connectionCount ? `${connectionCount} connections` : null);
  const experience = asRecordArray(p.experience);
  const education = asRecordArray(p.education);
  const licenses = asRecordArray(p.licenses);
  const projects = asRecordArray(p.projects);
  const volunteering = asRecordArray(p.volunteering);
  const recommendations = asRecordArray(p.recommendations);
  const honors = asRecordArray(p.honors);
  const languages = asRecordArray(p.languages);
  const featured = asRecordArray(p.featured);
  const skills = asStringArray(p.skills);
  const currentPosition =
    p.currentPosition && typeof p.currentPosition === 'object'
      ? (p.currentPosition as Record<string, unknown>)
      : null;

  return {
    displayName,
    firstName: str('firstName'),
    lastName: str('lastName'),
    headline,
    location,
    about,
    avatarUrl,
    coverPictureUrl: str('coverPictureUrl'),
    handle: str('handle') || str('publicIdentifier'),
    website: str('website'),
    industry: str('industry'),
    connectionDegree: str('connectionDegree'),
    relationshipCta: str('relationshipCta'),
    premium: bool('premium'),
    verified: bool('verified'),
    creator: bool('creator'),
    followersText,
    connectionsText,
    currentPosition,
    experience,
    education,
    licenses,
    projects,
    volunteering,
    recommendations,
    honors,
    languages,
    featured,
    skills,
    hasAny: Boolean(
      displayName ||
        headline ||
        location ||
        about ||
        avatarUrl ||
        experience.length ||
        education.length ||
        skills.length,
    ),
  };
}

function fieldStr(row: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const v = row[key];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return null;
}

function ProfileSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-zinc-100 pb-6">
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
        {title}
      </h3>
      {children}
    </section>
  );
}

function formatMetric(n: number | null | undefined) {
  if (n == null) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

const REACTION_LABELS: Record<string, string> = {
  LIKE: 'Like',
  PRAISE: 'Celebrate',
  EMPATHY: 'Love',
  APPRECIATION: 'Support',
  INTEREST: 'Insightful',
  ENTERTAINMENT: 'Funny',
};

function reactionLabel(type: string) {
  return REACTION_LABELS[type.toUpperCase()] || type;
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
  const [minLikes, setMinLikes] = useState(0);
  const [minComments, setMinComments] = useState(0);
  const [savingFilters, setSavingFilters] = useState(false);

  const reload = useCallback(async () => {
    const s = await getResearchStudio();
    setStudio(s);
    setMinLikes(Number(s.minLikes ?? s.settings?.minLikes ?? 0) || 0);
    setMinComments(Number(s.minComments ?? s.settings?.minComments ?? 0) || 0);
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

            <div className="space-y-2 border-b border-zinc-200 p-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                Engagement filter
              </p>
              <p className="text-[11px] leading-snug text-zinc-500">
                Keep posts with at least this many likes and comments. Saving removes posts below the bar.
              </p>
              <div className="flex gap-2">
                <label className="min-w-0 flex-1">
                  <span className="mb-1 block text-[11px] text-zinc-500">Min likes</span>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-sm text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                    value={minLikes}
                    onChange={(e) => setMinLikes(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                  />
                </label>
                <label className="min-w-0 flex-1">
                  <span className="mb-1 block text-[11px] text-zinc-500">Min comments</span>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-sm text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                    value={minComments}
                    onChange={(e) =>
                      setMinComments(Math.max(0, Math.floor(Number(e.target.value) || 0)))
                    }
                  />
                </label>
              </div>
              <button
                type="button"
                disabled={savingFilters}
                className={cn(btnOutline, 'w-full px-3 py-1.5 text-xs')}
                onClick={async () => {
                  setSavingFilters(true);
                  try {
                    const data = await updateEngagementFilters(studio.id, {
                      minLikes,
                      minComments,
                    });
                    const deleted = data.pruned?.deleted ?? 0;
                    toast.success(
                      deleted > 0
                        ? `Filters saved — removed ${deleted} post${deleted === 1 ? '' : 's'}`
                        : 'Filters saved',
                    );
                    await reload();
                    if (selectedProfileId) {
                      setProfileDetail(await getStudioProfileDetail(selectedProfileId));
                    }
                  } catch (err: any) {
                    toast.error(err?.response?.data?.message || 'Failed to save filters');
                  } finally {
                    setSavingFilters(false);
                  }
                }}
              >
                {savingFilters ? 'Saving…' : 'Apply filters'}
              </button>
            </div>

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

                {/* Full profile card */}
                <div className="space-y-6 border-b border-zinc-100 pb-6">
                  {person.coverPictureUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={person.coverPictureUrl}
                      alt=""
                      className="h-28 w-full rounded-lg object-cover"
                    />
                  ) : null}
                  <div className="flex gap-4">
                    {person.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={person.avatarUrl}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-sm font-semibold text-zinc-600">
                        {initials(
                          person.displayName || profileDetail.profile.displayName,
                        )}
                      </span>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {person.premium ? (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                            Premium
                          </span>
                        ) : null}
                        {person.verified ? (
                          <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-800">
                            Verified
                          </span>
                        ) : null}
                        {person.creator ? (
                          <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-medium text-violet-800">
                            Creator
                          </span>
                        ) : null}
                        {person.connectionDegree ? (
                          <span className="text-xs text-zinc-500">{person.connectionDegree}</span>
                        ) : null}
                      </div>
                      {person.headline ? (
                        <p className="text-sm font-medium text-zinc-800">{person.headline}</p>
                      ) : null}
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-zinc-500">
                        {person.location ? <span>{person.location}</span> : null}
                        {person.industry ? <span>{person.industry}</span> : null}
                        {person.handle ? <span>@{person.handle}</span> : null}
                        {person.followersText ? <span>{person.followersText}</span> : null}
                        {person.connectionsText ? <span>{person.connectionsText}</span> : null}
                      </div>
                      {person.relationshipCta ? (
                        <p className="text-xs text-zinc-500">{person.relationshipCta}</p>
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

                  {person.about && person.about !== person.headline ? (
                    <ProfileSection title="About">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
                        {person.about}
                      </p>
                    </ProfileSection>
                  ) : null}

                  {person.currentPosition || person.experience.length > 0 ? (
                    <ProfileSection title="Experience">
                      <ul className="space-y-4">
                        {(person.currentPosition
                          ? [person.currentPosition, ...person.experience]
                          : person.experience
                        )
                          .filter((row, i, arr) => {
                            const key = `${fieldStr(row, 'title')}|${fieldStr(row, 'company')}|${fieldStr(row, 'dateRange')}`;
                            return arr.findIndex(
                              (r) =>
                                `${fieldStr(r, 'title')}|${fieldStr(r, 'company')}|${fieldStr(r, 'dateRange')}` ===
                                key,
                            ) === i;
                          })
                          .map((row, i) => (
                            <li key={i} className="text-sm">
                              <p className="font-medium text-zinc-900">
                                {fieldStr(row, 'title') || 'Role'}
                                {fieldStr(row, 'company') ? (
                                  <span className="font-normal text-zinc-600">
                                    {' '}
                                    · {fieldStr(row, 'company')}
                                  </span>
                                ) : null}
                              </p>
                              <p className="text-xs text-zinc-500">
                                {[
                                  fieldStr(row, 'dateRange'),
                                  fieldStr(row, 'location'),
                                  fieldStr(row, 'employmentType'),
                                  fieldStr(row, 'workplaceType'),
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </p>
                              {fieldStr(row, 'description') ? (
                                <p className="mt-1 whitespace-pre-wrap text-zinc-600 line-clamp-6">
                                  {fieldStr(row, 'description')}
                                </p>
                              ) : null}
                            </li>
                          ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.education.length > 0 ? (
                    <ProfileSection title="Education">
                      <ul className="space-y-3">
                        {person.education.map((row, i) => (
                          <li key={i} className="text-sm">
                            <p className="font-medium text-zinc-900">
                              {fieldStr(row, 'school') || 'School'}
                            </p>
                            <p className="text-zinc-600">
                              {[fieldStr(row, 'degree'), fieldStr(row, 'grade')]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                            {fieldStr(row, 'dateRange') ? (
                              <p className="text-xs text-zinc-500">{fieldStr(row, 'dateRange')}</p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.skills.length > 0 ? (
                    <ProfileSection title="Skills">
                      <div className="flex flex-wrap gap-1.5">
                        {person.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </ProfileSection>
                  ) : null}

                  {person.licenses.length > 0 ? (
                    <ProfileSection title="Licenses & certifications">
                      <ul className="space-y-2 text-sm">
                        {person.licenses.map((row, i) => (
                          <li key={i}>
                            <p className="font-medium text-zinc-900">
                              {fieldStr(row, 'name') || 'Certification'}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {[fieldStr(row, 'issuer'), fieldStr(row, 'issued'), fieldStr(row, 'expires')]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.projects.length > 0 ? (
                    <ProfileSection title="Projects">
                      <ul className="space-y-3 text-sm">
                        {person.projects.map((row, i) => (
                          <li key={i}>
                            <p className="font-medium text-zinc-900">
                              {fieldStr(row, 'name', 'title') || 'Project'}
                            </p>
                            {fieldStr(row, 'dateRange') ? (
                              <p className="text-xs text-zinc-500">{fieldStr(row, 'dateRange')}</p>
                            ) : null}
                            {fieldStr(row, 'description') ? (
                              <p className="mt-1 text-zinc-600 line-clamp-4">
                                {fieldStr(row, 'description')}
                              </p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.volunteering.length > 0 ? (
                    <ProfileSection title="Volunteering">
                      <ul className="space-y-2 text-sm">
                        {person.volunteering.map((row, i) => (
                          <li key={i}>
                            <p className="font-medium text-zinc-900">
                              {fieldStr(row, 'role') || 'Volunteer'}
                              {fieldStr(row, 'organization') ? (
                                <span className="font-normal text-zinc-600">
                                  {' '}
                                  · {fieldStr(row, 'organization')}
                                </span>
                              ) : null}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {[fieldStr(row, 'dateRange'), fieldStr(row, 'cause')]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.recommendations.length > 0 ? (
                    <ProfileSection title="Recommendations">
                      <ul className="space-y-4 text-sm">
                        {person.recommendations.map((row, i) => (
                          <li key={i}>
                            <p className="font-medium text-zinc-900">
                              {fieldStr(row, 'givenBy', 'authorName') || 'Recommendation'}
                            </p>
                            {fieldStr(row, 'givenByHeadline', 'authorHeadline') ? (
                              <p className="text-xs text-zinc-500">
                                {fieldStr(row, 'givenByHeadline', 'authorHeadline')}
                              </p>
                            ) : null}
                            {fieldStr(row, 'description', 'text') ? (
                              <p className="mt-1 whitespace-pre-wrap text-zinc-600 line-clamp-5">
                                {fieldStr(row, 'description', 'text')}
                              </p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.honors.length > 0 ? (
                    <ProfileSection title="Honors & awards">
                      <ul className="space-y-2 text-sm">
                        {person.honors.map((row, i) => (
                          <li key={i}>
                            <p className="font-medium text-zinc-900">
                              {fieldStr(row, 'title') || 'Award'}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {[fieldStr(row, 'issuedBy', 'issuer'), fieldStr(row, 'issuedAt', 'issuedOn')]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.languages.length > 0 ? (
                    <ProfileSection title="Languages">
                      <ul className="space-y-1 text-sm text-zinc-700">
                        {person.languages.map((row, i) => (
                          <li key={i}>
                            {fieldStr(row, 'name') || 'Language'}
                            {fieldStr(row, 'proficiency')
                              ? ` · ${fieldStr(row, 'proficiency')}`
                              : ''}
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}

                  {person.featured.length > 0 ? (
                    <ProfileSection title="Featured">
                      <ul className="space-y-2 text-sm">
                        {person.featured.map((row, i) => (
                          <li key={i}>
                            <p className="font-medium text-zinc-900">
                              {fieldStr(row, 'title') || fieldStr(row, 'type') || 'Featured'}
                            </p>
                            {fieldStr(row, 'url') ? (
                              <a
                                href={fieldStr(row, 'url')!}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-brand-main hover:underline"
                              >
                                Open
                              </a>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </ProfileSection>
                  ) : null}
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
                        const images = media.filter(
                          (m) =>
                            (m.kind || 'image') === 'image' ||
                            m.kind === 'gif' ||
                            /\.(jpe?g|png|gif|webp)/i.test(m.url || m.sourceUrl || ''),
                        );
                        const documents = media.filter((m) => m.kind === 'document');
                        const videos = media.filter((m) => m.kind === 'video');
                        const otherMedia = media.filter(
                          (m) =>
                            !images.includes(m) && !documents.includes(m) && !videos.includes(m),
                        );
                        const reactions =
                          post.metrics.reactionBreakdown?.length
                            ? post.metrics.reactionBreakdown
                            : post.engagement?.reactions || [];
                        const authorName =
                          post.author?.name ||
                          (typeof post.author?.publicIdentifier === 'string'
                            ? post.author.publicIdentifier
                            : null);
                        return (
                          <article key={post.id} className="py-5 first:pt-0">
                            {post.headerText ? (
                              <p className="mb-2 text-xs text-zinc-500">{post.headerText}</p>
                            ) : null}
                            {authorName || post.author?.headline ? (
                              <div className="mb-2 flex items-center gap-2">
                                {post.author?.avatarUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={post.author.avatarUrl}
                                    alt=""
                                    className="h-8 w-8 rounded-full object-cover"
                                  />
                                ) : null}
                                <div className="min-w-0">
                                  {authorName ? (
                                    <p className="truncate text-sm font-medium text-zinc-900">
                                      {post.author?.linkedinUrl ? (
                                        <a
                                          href={post.author.linkedinUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="hover:text-brand-main"
                                        >
                                          {authorName}
                                        </a>
                                      ) : (
                                        authorName
                                      )}
                                    </p>
                                  ) : null}
                                  {post.author?.headline ? (
                                    <p className="truncate text-xs text-zinc-500">
                                      {post.author.headline}
                                    </p>
                                  ) : null}
                                </div>
                              </div>
                            ) : null}

                            <p className="text-xs text-zinc-400">
                              {post.publishedAt
                                ? new Date(post.publishedAt).toLocaleDateString(undefined, {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : 'Unknown date'}
                              {post.postedAgoText ? (
                                <>
                                  <span className="mx-1.5 text-zinc-300">·</span>
                                  {post.postedAgoText}
                                </>
                              ) : null}
                            </p>

                            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500">
                              <span>{formatMetric(post.metrics.likes ?? post.metrics.reactions)} likes</span>
                              <span>{formatMetric(post.metrics.comments)} comments</span>
                              <span>
                                {formatMetric(post.metrics.shares ?? post.metrics.reposts)} shares
                              </span>
                              {post.metrics.impressions != null ? (
                                <span>{formatMetric(post.metrics.impressions)} impressions</span>
                              ) : null}
                            </div>

                            {reactions.length > 0 ? (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {reactions.map((r) => (
                                  <span
                                    key={`${post.id}-${r.type}`}
                                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] text-zinc-600"
                                  >
                                    <span className="font-medium text-zinc-800">
                                      {reactionLabel(r.type)}
                                    </span>
                                    {formatMetric(r.count)}
                                  </span>
                                ))}
                              </div>
                            ) : null}

                            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">
                              {post.bodyText || post.abstractSummary || (
                                <span className="text-zinc-400">No text captured for this post.</span>
                              )}
                            </p>

                            {post.contentAttributes && post.contentAttributes.length > 0 ? (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {post.contentAttributes
                                  .filter((a) => a.hyperlink || a.text || a.type)
                                  .slice(0, 12)
                                  .map((a, i) =>
                                    a.hyperlink ? (
                                      <a
                                        key={i}
                                        href={a.hyperlink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rounded border border-zinc-200 px-1.5 py-0.5 text-[11px] text-brand-main hover:underline"
                                      >
                                        {a.text || a.type || 'link'}
                                      </a>
                                    ) : (
                                      <span
                                        key={i}
                                        className="rounded border border-zinc-200 px-1.5 py-0.5 text-[11px] text-zinc-500"
                                      >
                                        {a.text || a.type}
                                      </span>
                                    ),
                                  )}
                              </div>
                            ) : null}

                            {images.length ? (
                              <div
                                className={cn(
                                  'mt-3 grid gap-2',
                                  images.length === 1
                                    ? 'grid-cols-1'
                                    : images.length === 2
                                      ? 'grid-cols-2'
                                      : 'grid-cols-2 sm:grid-cols-3',
                                )}
                              >
                                {images.map((m, i) => {
                                  const src = m.url || m.sourceUrl!;
                                  return (
                                    <a
                                      key={i}
                                      href={src}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="block overflow-hidden rounded-md border border-zinc-200 bg-zinc-50"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={src}
                                        alt=""
                                        className={cn(
                                          'w-full object-cover',
                                          images.length === 1 ? 'max-h-80' : 'h-36',
                                        )}
                                      />
                                    </a>
                                  );
                                })}
                              </div>
                            ) : null}

                            {videos.length ? (
                              <div className="mt-3 space-y-2">
                                {videos.map((m, i) => {
                                  const src = m.url || m.sourceUrl!;
                                  return (
                                    <div
                                      key={i}
                                      className="overflow-hidden rounded-md border border-zinc-200 bg-black/5"
                                    >
                                      <video
                                        src={src}
                                        controls
                                        className="max-h-72 w-full"
                                        preload="metadata"
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            ) : null}

                            {documents.length || otherMedia.length ? (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {[...documents, ...otherMedia].map((m, i) => {
                                  const src = m.url || m.sourceUrl!;
                                  return (
                                    <a
                                      key={i}
                                      href={src}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100"
                                    >
                                      <span className="font-medium capitalize">
                                        {m.kind || 'media'}
                                      </span>
                                      <span className="max-w-[160px] truncate text-zinc-500">
                                        {m.name || 'Open'}
                                      </span>
                                    </a>
                                  );
                                })}
                              </div>
                            ) : null}

                            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                              {post.sourceUrl || post.shareLinkedinUrl ? (
                                <a
                                  href={post.sourceUrl || post.shareLinkedinUrl || '#'}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-medium text-zinc-500 hover:text-brand-main"
                                >
                                  View on LinkedIn
                                </a>
                              ) : null}
                              {post.entityId ? (
                                <span className="font-mono text-[10px] text-zinc-400">
                                  id {post.entityId}
                                </span>
                              ) : null}
                              {post.shareUrn ? (
                                <span className="max-w-[220px] truncate font-mono text-[10px] text-zinc-400">
                                  {post.shareUrn}
                                </span>
                              ) : null}
                            </div>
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
