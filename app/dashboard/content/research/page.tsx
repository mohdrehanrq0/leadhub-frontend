'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { btnPrimary } from '@/components/ui/styles';
import { CONTENT_RESEARCH_UI } from '@/lib/features';
import { cn } from '@/lib/utils';
import {
  ResearchLinkedInPostCard,
  resolvePostAuthor,
} from '@/components/content-research/ResearchLinkedInPostCard';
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

function isJunkName(s: string | null | undefined): boolean {
  const t = (s || '').trim();
  if (!t || t.length < 2) return true;
  if (!/\s/.test(t) && t.length > 14) return true;
  return /^(feed post|all activity|posts|recent activity|linkedin|activity|profile)$/i.test(t);
}

function looksLikePersonName(s: string | null | undefined): boolean {
  const t = (s || '').trim();
  if (isJunkName(t) || t.length > 70) return false;
  if (/[.!?:]/.test(t)) return false;
  const words = t.split(/\s+/);
  return words.length >= 2 && words.length <= 6;
}

function looksLikePostBody(s: string | null | undefined): boolean {
  const t = (s || '').trim();
  if (!t) return false;
  if (t.length > 160) return true;
  return (t.match(/[.!?]/g) || []).length >= 2;
}

function titleFromSlug(url: string | null | undefined): string | null {
  if (!url) return null;
  const slug =
    url.match(/linkedin\.com\/in\/([^/?#]+)/i)?.[1] ||
    url.match(/x\.com\/([^/?#]+)/i)?.[1] ||
    null;
  if (!slug) return null;
  const decoded = decodeURIComponent(slug).replace(/_/g, '-');
  if (!decoded.includes('-')) return null;
  const words = decoded
    .split('-')
    .map((w) => w.trim())
    .filter((w) => w && !/^\d+$/.test(w) && w.length < 18);
  if (words.length < 2) return null;
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function firstString(raw: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const v = raw[key];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return null;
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
  const firstLast = [str('firstName'), str('lastName')].filter(Boolean).join(' ').trim() || null;
  const displayName =
    (!isJunkName(str('fullName')) ? str('fullName') : null) ||
    firstLast ||
    (!isJunkName(str('displayName')) ? str('displayName') : null) ||
    (!isJunkName(str('name')) ? str('name') : null);
  const rawHeadline = str('headline');
  const headline =
    rawHeadline &&
    !looksLikePostBody(rawHeadline) &&
    rawHeadline.length <= 180 &&
    rawHeadline !== displayName
      ? rawHeadline
      : null;
  const location = str('location');
  const aboutRaw = str('about') || str('summary');
  const about = aboutRaw && !looksLikePostBody(aboutRaw) ? aboutRaw : null;
  const avatarUrl =
    str('avatarUrl') ||
    firstString(p, ['pictureUrl', 'photoUrl', 'imageUrl', 'profilePictureUrl', 'picture']);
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

function profileIdentity(
  profile: StudioProfileDetail['profile'] | undefined,
  person: ReturnType<typeof personFields>,
  posts?: StudioProfileDetail['posts'],
) {
  const author = posts?.find((p) => p.author?.name || p.author?.avatarUrl)?.author;
  const nameCandidates = [
    person.displayName,
    author?.name,
    looksLikePersonName(person.headline) ? person.headline : null,
    profile?.displayName,
    titleFromSlug(profile?.profileUrl),
  ];
  const name =
    nameCandidates.find((s) => s && !isJunkName(s) && !looksLikePostBody(s))?.trim() || 'Profile';

  let headline = person.headline;
  if (!headline || headline === name || looksLikePersonName(headline) || looksLikePostBody(headline)) {
    headline = author?.headline && !looksLikePostBody(author.headline) ? author.headline : null;
  }
  if (headline === name) headline = null;

  const avatarUrl = person.avatarUrl || author?.avatarUrl || null;
  return { name, headline, avatarUrl };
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
  const identity = profileDetail
    ? profileIdentity(profileDetail.profile, person, profileDetail.posts)
    : null;
  const currentCompany =
    person.currentPosition
      ? fieldStr(person.currentPosition, 'company', 'companyName')
      : fieldStr(person.experience[0] || {}, 'company', 'companyName');
  const school = fieldStr(person.education[0] || {}, 'school', 'name');

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex flex-wrap items-start justify-between gap-4 pb-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-[20px] sm:leading-7">
            Research Studio
          </h1>
          <p className="text-[13px] leading-5 text-zinc-500">
            Curate creator profiles and your positioning context for Claude/MCP.
          </p>
        </div>
        <button
          type="button"
          className={cn(
            'rounded-md px-4 py-2 text-sm font-medium transition-colors',
            connectReady
              ? 'bg-brand-main text-white hover:opacity-90'
              : 'cursor-not-allowed bg-zinc-100 text-zinc-400 opacity-70',
          )}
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
      </header>

      <div className="flex flex-wrap items-center gap-3 pb-4">
        {(readiness?.gates || []).map((g) => (
          <span
            key={g.id}
            title={g.detail || g.label}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-600"
          >
            <span
              className={cn('text-[13px]', g.complete ? 'text-emerald-600' : 'text-zinc-400')}
              aria-hidden
            >
              {g.complete ? '●' : '○'}
            </span>
            {GATE_SHORT[g.id] || g.label}
          </span>
        ))}
        {!studio.extensionSyncAttestedAt ? (
          <button
            type="button"
            className="text-[11px] font-medium text-brand-main underline underline-offset-2 hover:opacity-80"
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

      <nav aria-label="Workspace sections" className="flex items-center gap-6 border-b border-zinc-200">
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
              '-mb-px pb-2.5 text-sm font-medium transition-colors',
              tab === id
                ? 'border-b-2 border-brand-main text-brand-main'
                : 'border-b-2 border-transparent text-zinc-500 hover:text-zinc-800',
            )}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === 'profiles' ? (
        <div className="flex min-w-0 flex-1 flex-col items-stretch gap-6 pt-6 lg:flex-row lg:items-start">
          {/* Left rail — Stitch asymmetric master-detail */}
          <aside className="flex w-full shrink-0 flex-col gap-5 lg:sticky lg:top-0 lg:w-[260px] lg:self-start">
            <form
              className="flex items-center overflow-hidden rounded-md border border-zinc-200 bg-white transition-all focus-within:border-brand-main focus-within:ring-2 focus-within:ring-brand-main/15"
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
                className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-0"
                placeholder="Paste LinkedIn or X profile URL..."
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                required
              />
              <button
                type="submit"
                disabled={adding}
                className="shrink-0 border-l border-zinc-200 px-3 py-2 text-xs font-medium text-brand-main hover:bg-zinc-50"
              >
                {adding ? '…' : 'Add'}
              </button>
            </form>

            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Engagement filter
              </p>
              <p className="text-[12px] leading-4 text-zinc-500">
                Drop posts below both thresholds
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-zinc-500">Min likes</span>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                    value={minLikes}
                    onChange={(e) => setMinLikes(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-zinc-500">Min comments</span>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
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
                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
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

            <div className="flex max-h-[min(70vh,640px)] flex-col divide-y divide-zinc-200/60 overflow-y-auto">
              {profiles.length === 0 ? (
                <p className="px-3.5 py-8 text-center text-[13px] text-zinc-500">
                  Paste a profile URL to start.
                </p>
              ) : (
                profiles.map((p) => {
                  const count = readiness?.profiles.find((r) => r.id === p.id)?.postCount ?? 0;
                  const selected = selectedProfileId === p.id;
                  const railPerson = personFields(p.personProfile);
                  const railId = profileIdentity(
                    {
                      ...p,
                      personProfile: p.personProfile || {},
                      sourceStatus: p.sourceStatus,
                      historicalImportLimit: 200,
                    } as StudioProfileDetail['profile'],
                    railPerson,
                    selectedProfileId === p.id ? profileDetail?.posts : undefined,
                  );
                  const railName = railId.name;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProfileId(p.id)}
                      className={cn(
                        'flex w-full items-center gap-3 border-l-2 px-3.5 py-3 text-left transition-colors',
                        selected
                          ? 'border-brand-main bg-zinc-50'
                          : 'border-transparent hover:bg-zinc-50/60',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-medium',
                          selected ? 'bg-blue-100 text-blue-900' : 'bg-zinc-100 text-zinc-700',
                        )}
                      >
                        {railId.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={railId.avatarUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials(railName)
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-zinc-900">
                          {railName}
                        </span>
                        <span className="flex items-center gap-1.5 text-[13px] capitalize text-zinc-500">
                          <span>{p.platform}</span>
                          <span className="text-zinc-300">·</span>
                          <span>{count} posts</span>
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Main pane */}
          <section className="flex min-h-[420px] min-w-0 flex-1 flex-col gap-6">
            {detailLoading ? (
              <p className="text-sm text-zinc-500">Loading profile…</p>
            ) : !selectedProfileId || !profileDetail || !identity ? (
              <div className="flex h-full min-h-[320px] items-center justify-center">
                <p className="text-sm text-zinc-500">Select a profile to inspect posts and bio.</p>
              </div>
            ) : (
              <div className="flex min-w-0 flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-[13px] text-zinc-500">
                    <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium capitalize text-zinc-600">
                      {profileDetail.profile.platform}
                    </span>
                    <span>
                      {profileDetail.postCount} posts
                    </span>
                    {profileDetail.profile.profileUrl ? (
                      <a
                        href={profileDetail.profile.profileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-brand-main hover:underline"
                      >
                        Open profile
                      </a>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="rounded-md border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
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
                </div>

                {/* LinkedIn-style identity card */}
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
                  <div className="relative h-24 bg-[#70B5F9] sm:h-28">
                    {person.coverPictureUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={person.coverPictureUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="px-5 pb-5 sm:px-6">
                    <div className="-mt-10 flex items-end justify-between gap-4">
                      <div className="h-[88px] w-[88px] overflow-hidden rounded-full border-[3px] border-white bg-zinc-100">
                        {identity.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={identity.avatarUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-lg font-semibold text-zinc-600">
                            {initials(identity.name)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h2 className="text-xl font-semibold leading-7 tracking-tight text-zinc-900">
                          {identity.name}
                        </h2>
                        {identity.headline ? (
                          <p className="mt-0.5 max-w-[42rem] text-sm leading-5 text-zinc-600">
                            {identity.headline}
                          </p>
                        ) : null}
                        {person.location ? (
                          <p className="mt-1 text-[13px] text-zinc-500">{person.location}</p>
                        ) : null}
                        <p className="mt-1 text-[13px] text-zinc-600">
                          {[person.followersText, person.connectionsText].filter(Boolean).join(' · ') ||
                            null}
                        </p>
                      </div>
                      {(currentCompany || school) ? (
                        <div className="hidden min-w-[180px] shrink-0 flex-col gap-2 pt-1 sm:flex">
                          {currentCompany ? (
                            <p className="text-[13px] font-medium text-zinc-800">{currentCompany}</p>
                          ) : null}
                          {school ? (
                            <p className="text-[13px] font-medium text-zinc-800">{school}</p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                    {!person.hasAny ? (
                      <p className="mt-3 text-sm text-zinc-400">
                        Person details will appear after the next successful scrape.
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Posts feed — LinkedIn-style cards */}
                <div className="flex flex-col">
                  <div className="flex items-center justify-between pb-3">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Scraped Posts
                    </h3>
                  </div>
                  {profileDetail.posts.length === 0 ? (
                    <p className="rounded-lg border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
                      No posts yet. Keep the extension signed in, or Re-scrape.
                    </p>
                  ) : (
                    <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white">
                      {profileDetail.posts.map((post) => (
                        <ResearchLinkedInPostCard
                          key={post.id}
                          post={post}
                          author={resolvePostAuthor(post, profileDetail.profile, {
                            displayName: identity.name,
                            headline: identity.headline,
                            avatarUrl: identity.avatarUrl,
                          })}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <details className="group rounded-lg border border-zinc-200 bg-white">
                  <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-zinc-800 marker:content-none [&::-webkit-details-marker]:hidden">
                    Profile details (experience, education, skills)
                    <span className="ml-2 text-xs font-normal text-zinc-500 group-open:hidden">
                      Show
                    </span>
                  </summary>
                <div className="space-y-6 border-t border-zinc-100 px-4 pb-6 pt-2">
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
                </details>
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="max-w-2xl py-6">
          <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
                  Your Positioning Context
                </h2>
                <p className="mt-1 text-sm leading-[22px] text-zinc-500">
                  Markdown for name, voice, positioning, and proof — required for Connect.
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
              className="min-h-[420px] w-full resize-y rounded-md border border-zinc-200 bg-white px-4 py-3 font-mono text-[13px] leading-[22px] text-zinc-800 placeholder:text-zinc-400 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
              value={aboutMd}
              onChange={(e) => setAboutMd(e.target.value)}
              spellCheck={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
