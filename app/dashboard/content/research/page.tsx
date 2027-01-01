'use client';
import {Upgrade,usePro} from '@/components/billing/PlanAccess';

import { Discovery } from '@/components/content-research/Discovery';
import { CreatorPatterns, SelectionDraft } from '@/components/content-research/CreatorPatterns';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { btnPrimary } from '@/components/ui/styles';
import { CONTENT_RESEARCH_UI } from '@/lib/features';
import { cn } from '@/lib/utils';
import {
  ResearchLinkedInPostCard,
  resolvePostAuthor,
} from '@/components/content-research/ResearchLinkedInPostCard';
import { ContentPackGuideModal } from '@/components/content-research/ContentPackGuideModal';
import {
  attestExtensionSync,
  deleteProfile,
  downloadStudioContentPack,
  getResearchStudio,
  getStudioProfileDetail,
  getStudioReadiness,
  importWorkspaceProfileIntoStudio,
  listStudioSyncRuns,
  pasteProfile,
  saveStudioSelfMarkdown,
  syncProfile,
  updateEngagementFilters,
  type ResearchProject,
  type ResearchSyncRun,
  type StudioProfileDetail,
  type StudioReadiness,
} from '@/lib/content-research';
import { flushResearchOutbox } from '@/lib/flush-research-outbox';
import {
  getResearchScanMode,
  setResearchScanMode,
  type ResearchScanMode,
} from '@/lib/research-scan-mode';
import { normalizeLinkedInMediaUrl } from '@/lib/linkedin-media-url';

type TabId = 'profiles' | 'about' | 'patterns' | 'discovery';
type PostPageSize = 5 | 10 | 20;

type StudioPost = StudioProfileDetail['posts'][number];

function postLikes(p: StudioPost): number {
  return Number(p.metrics?.likes ?? p.metrics?.reactions ?? 0) || 0;
}
function postComments(p: StudioPost): number {
  return Number(p.metrics?.comments ?? 0) || 0;
}
function postReshares(p: StudioPost): number {
  return Number(p.metrics?.shares ?? p.metrics?.reposts ?? 0) || 0;
}
function postPublishedMs(p: StudioPost): number | null {
  if (p.publishedAt) {
    const t = Date.parse(p.publishedAt);
    if (Number.isFinite(t)) return t;
  }
  if (typeof p.postedAtTimestamp === 'number' && Number.isFinite(p.postedAtTimestamp)) {
    return p.postedAtTimestamp > 1e11 ? p.postedAtTimestamp : p.postedAtTimestamp * 1000;
  }
  return null;
}

function csvEscape(value: unknown): string {
  const s = value == null ? '' : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function exportPostsCsv(posts: StudioPost[], meta: { profileName: string; profileUrl?: string | null }) {
  const header = [
    'id',
    'publishedAt',
    'likes',
    'comments',
    'reshares',
    'sourceUrl',
    'body',
    'profileName',
    'profileUrl',
  ];
  const rows = posts.map((p) =>
    [
      p.id,
      p.publishedAt || '',
      postLikes(p),
      postComments(p),
      postReshares(p),
      p.sourceUrl || p.shareLinkedinUrl || '',
      (p.bodyText || p.abstractSummary || '').replace(/\s+/g, ' ').trim(),
      meta.profileName,
      meta.profileUrl || '',
    ]
      .map(csvEscape)
      .join(','),
  );
  const blob = new Blob([[header.join(','), ...rows].join('\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `research-posts-${meta.profileName.replace(/\s+/g, '-').slice(0, 40) || 'export'}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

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

/** Studio engagement gate — likes below this are not allowed. */
const MIN_LIKES_FLOOR = 50;

const PENDING_SYNC = new Set(['awaiting_extension', 'queued', 'running']);

function isXPlatform(platform: string | null | undefined): boolean {
  const p = (platform || '').toLowerCase();
  return p === 'x' || p === 'twitter';
}

function platformLabel(platform: string | null | undefined): string {
  return isXPlatform(platform) ? 'X' : 'LinkedIn';
}

/** Distinct LinkedIn (blue) vs X (ink) chrome for selection + badges. */
function platformChrome(platform: string | null | undefined) {
  if (isXPlatform(platform)) {
    return {
      railSelected: 'border-zinc-900 bg-zinc-900/[0.06] ring-1 ring-inset ring-zinc-900/15',
      railIdle: 'border-transparent hover:bg-zinc-50/80',
      avatarSelected: 'bg-zinc-900 text-white',
      avatarIdle: 'bg-zinc-100 text-zinc-700',
      badge: 'border-zinc-800 bg-zinc-900 text-white',
    };
  }
  return {
    railSelected: 'border-[#0a66c2] bg-[#0a66c2]/[0.06] ring-1 ring-inset ring-[#0a66c2]/20',
    railIdle: 'border-transparent hover:bg-zinc-50/80',
    avatarSelected: 'bg-[#0a66c2]/15 text-[#0a66c2]',
    avatarIdle: 'bg-zinc-100 text-zinc-700',
    badge: 'border-[#0a66c2]/30 bg-[#0a66c2]/10 text-[#0a66c2]',
  };
}

function latestSyncForProfile(runs: ResearchSyncRun[], profileId: string): ResearchSyncRun | null {
  return runs.find((r) => r.referenceProfileId === profileId) || null;
}

/** Button / rail label for scrape lifecycle. */
function scrapeActionLabel(opts: {
  queuing?: boolean;
  syncStatus?: string | null;
  sourceStatus?: string | null;
  idleLabel?: string;
}): string {
  if (opts.queuing) return 'Queuing…';
  const sync = (opts.syncStatus || '').toLowerCase();
  if (sync === 'awaiting_extension' || sync === 'queued') return 'Queued';
  if (sync === 'running') return 'Scraping…';
  const source = (opts.sourceStatus || '').toLowerCase();
  if (source === 'validating') return 'Scraping…';
  if (sync === 'needs_attention' || sync === 'partial') {
    return opts.idleLabel === 'Add' ? 'Add' : 'Retry scrape';
  }
  if (source === 'error' || source === 'needs_attention' || source === 'unavailable') {
    return opts.idleLabel === 'Add' ? 'Add' : 'Retry scrape';
  }
  return opts.idleLabel || 'Re-scrape';
}

function isAttentionStatus(status?: string | null): boolean {
  const s = (status || '').toLowerCase();
  return s === 'error' || s === 'needs_attention' || s === 'unavailable' || s === 'partial';
}

function isScrapeBusy(opts: {
  queuing?: boolean;
  syncStatus?: string | null;
  sourceStatus?: string | null;
}): boolean {
  if (opts.queuing) return true;
  const sync = (opts.syncStatus || '').toLowerCase();
  if (PENDING_SYNC.has(sync)) return true;
  return (opts.sourceStatus || '').toLowerCase() === 'validating';
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] || ''}${parts[1]![0] || ''}`.toUpperCase();
}

/** LinkedIn CDN tokens expire/revoke → 403 InvalidToken; fall back to initials. */
function ResearchAvatar({
  src,
  name,
  className,
  imgClassName,
}: {
  src: string | null | undefined;
  name: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const fixed = normalizeLinkedInMediaUrl(src) || src || null;
  if (!fixed || failed) {
    return <span className={className}>{initials(name)}</span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={fixed}
      alt=""
      referrerPolicy="no-referrer"
      className={imgClassName || 'h-full w-full object-cover'}
      onError={() => setFailed(true)}
    />
  );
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
  if (
    /^(feed post|all activity|posts|recent activity|linkedin|activity|profile|linkedin profile)$/i.test(
      t,
    )
  )
    return true;
  // Provisional all-lowercase slug-derived names
  if (/^[a-z0-9]+(?:\s+[a-z0-9]+)+$/.test(t) && t === t.toLowerCase()) return true;
  return false;
}

function shortProfileUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/+$/, '');
    return `${u.host}${path}`;
  } catch {
    return url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }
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
    url.match(/linkedin\.com\/in\/([^/?#]+)/i)?.[1] || url.match(/x\.com\/([^/?#]+)/i)?.[1] || null;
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
  const locationRaw = str('location');
  // Profile header never shows About/summary essays (post-like copy often lands there).
  const aboutRaw = str('about') || str('summary');
  const about =
    aboutRaw && aboutRaw.length >= 8 && !/^(about|summary)$/i.test(aboutRaw) ? aboutRaw : null;
  const avatarUrlRaw =
    str('avatarUrl') ||
    firstString(p, ['pictureUrl', 'photoUrl', 'imageUrl', 'profilePictureUrl', 'picture']);
  const avatarUrl = normalizeLinkedInMediaUrl(avatarUrlRaw) || avatarUrlRaw;
  const followerCount = num('followerCount');
  const connectionCount = str('connectionCount');
  const followersRaw =
    str('followersText') ||
    (followerCount != null ? `${followerCount.toLocaleString()} followers` : null);
  const connectionsRaw =
    str('followingText') || (connectionCount ? `${connectionCount} connections` : null);
  // Reject post-body / essay leakage into compact header fields.
  const location =
    locationRaw && !looksLikePostBody(locationRaw) && locationRaw.length <= 120 ? locationRaw : null;
  const followersText =
    followersRaw && !looksLikePostBody(followersRaw) && followersRaw.length <= 80 ? followersRaw : null;
  const connectionsText =
    connectionsRaw && !looksLikePostBody(connectionsRaw) && connectionsRaw.length <= 80
      ? connectionsRaw
      : null;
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

function ProfileSection({ title, children }: { title: string; children: ReactNode }) {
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
  const author = posts?.find((p) => {
    const n = p.author?.name;
    return (n && !isJunkName(n)) || p.author?.avatarUrl;
  })?.author;
  const nameCandidates = [
    person.displayName,
    author?.name,
    looksLikePersonName(person.headline) ? person.headline : null,
    !isJunkName(profile?.displayName) ? profile?.displayName : null,
    titleFromSlug(profile?.profileUrl),
  ];
  const name =
    nameCandidates.find((s) => s && !isJunkName(s) && !looksLikePostBody(s))?.trim() || 'Profile';

  let headline = person.headline;
  if (!headline || headline === name || looksLikePersonName(headline) || looksLikePostBody(headline)) {
    headline = author?.headline && !looksLikePostBody(author.headline) ? author.headline : null;
  }
  if (headline === name) headline = null;

  const avatarUrl =
    normalizeLinkedInMediaUrl(person.avatarUrl || author?.avatarUrl) ||
    person.avatarUrl ||
    author?.avatarUrl ||
    null;
  const profileUrl =
    profile?.profileUrl ||
    (typeof person.handle === 'string' && profile?.platform === 'linkedin'
      ? `https://www.linkedin.com/in/${person.handle}`
      : null) ||
    author?.linkedinUrl ||
    null;
  return { name, headline, avatarUrl, profileUrl };
}

export default function ResearchStudioPage() {
 const pro=usePro();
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
  const [minLikes, setMinLikes] = useState(MIN_LIKES_FLOOR);
  const [minComments, setMinComments] = useState(0);
  const [savingFilters, setSavingFilters] = useState(false);
  const [deletingProfile, setDeletingProfile] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [packGuideOpen, setPackGuideOpen] = useState(false);
  const [importingBrand, setImportingBrand] = useState(false);
  const [attesting, setAttesting] = useState(false);
  const [queuingScrapeId, setQueuingScrapeId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [uploadingAbout, setUploadingAbout] = useState(false);
  const [syncRuns, setSyncRuns] = useState<ResearchSyncRun[]>([]);
  const [scanMode, setScanMode] = useState<ResearchScanMode>('silent');
  const [savingScanMode, setSavingScanMode] = useState(false);

  // Per-profile post list: pagination, engagement/date filters, selection
  const [postPageSize, setPostPageSize] = useState<PostPageSize>(5);
  const [postPage, setPostPage] = useState(0);
  const [creatorQuery, setCreatorQuery] = useState('');
  const [network, setNetwork] = useState('all');
  const [postQuery, setPostQuery] = useState('');
  const [rank, setRank] = useState('recent');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterMinLikes, setFilterMinLikes] = useState(0);
  const [filterMinComments, setFilterMinComments] = useState(0);
  const [filterMinReshares, setFilterMinReshares] = useState(0);
  const [selectedPostIds, setSelectedPostIds] = useState<Set<string>>(() => new Set());

  const reload = useCallback(async () => {
    const s = await getResearchStudio();
    setStudio(s);
    setMinLikes(
      Math.max(
        MIN_LIKES_FLOOR,
        Number(s.minLikes ?? s.settings?.minLikes ?? MIN_LIKES_FLOOR) || MIN_LIKES_FLOOR,
      ),
    );
    setMinComments(Number(s.minComments ?? s.settings?.minComments ?? 0) || 0);
    setAboutMd(s.selfMarkdown?.trim() ? s.selfMarkdown : DEFAULT_ABOUT_MD);
    const [r, runs] = await Promise.all([
      getStudioReadiness(),
      listStudioSyncRuns(s.id).catch(() => [] as ResearchSyncRun[]),
    ]);
    setReadiness(r);
    setSyncRuns(runs);
    return { studio: s, readiness: r, syncRuns: runs };
  }, []);

  useEffect(() => {
    if (!CONTENT_RESEARCH_UI) return;
    reload()
      .catch((err) => toast.error(err?.response?.data?.message || 'Failed to load Research Studio'))
      .finally(() => setLoading(false));
  }, [reload]);

  useEffect(() => {
    if (!CONTENT_RESEARCH_UI) return;
    void getResearchScanMode()
      .then(setScanMode)
      .catch(() => undefined);
  }, []);

  const profiles = useMemo(
    () =>
      (studio?.profiles || []).filter(
        (p) => p.watchlistStatus !== 'removed' && (p.platform === 'linkedin' || p.platform === 'x'),
      ),
    [studio],
  );

  const anyScrapePending = useMemo(() => {
    if (queuingScrapeId) return true;
    if (profiles.some((p) => p.sourceStatus === 'validating')) return true;
    return syncRuns.some((r) => PENDING_SYNC.has((r.status || '').toLowerCase()));
  }, [profiles, syncRuns, queuingScrapeId]);

  // Poll while scrapes are queued / running so buttons flip Queued → Scraping → idle.
  useEffect(() => {
    if (!CONTENT_RESEARCH_UI || !studio?.id || !anyScrapePending) return;
    let cancelled = false;
    const tick = async () => {
      try {
        const [s, runs] = await Promise.all([
          getResearchStudio(),
          listStudioSyncRuns(studio.id).catch(() => [] as ResearchSyncRun[]),
        ]);
        if (cancelled) return;
        setStudio(s);
        setSyncRuns(runs);
        if (selectedProfileId) {
          const d = await getStudioProfileDetail(selectedProfileId);
          if (!cancelled) setProfileDetail(d);
        }
        const r = await getStudioReadiness();
        if (!cancelled) setReadiness(r);
      } catch {
        /* ignore transient poll errors */
      }
    };
    const id = window.setInterval(tick, 5000);
    // Nudge the extension once when we enter a pending scrape state.
    void flushResearchOutbox(2500);
    void tick();
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [anyScrapePending, studio?.id, selectedProfileId]);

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
    // Reset list controls when switching profiles
    setPostQuery('');
    setPostPage(0);
    setSelectedPostIds(new Set());
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterMinLikes(0);
    setFilterMinComments(0);
    setFilterMinReshares(0);
    setPostPageSize(5);

    let cancelled = false;
    setDetailLoading(true);
    getStudioProfileDetail(selectedProfileId)
      .then((d) => {
        if (cancelled) return;
        setProfileDetail(d);
        // Keep sidebar in sync when detail heals name/avatar from post authors.
        setStudio((prev) => {
          if (!prev?.profiles) return prev;
          return {
            ...prev,
            profiles: prev.profiles.map((p) =>
              p.id === d.profile.id
                ? {
                    ...p,
                    displayName: d.profile.displayName,
                    profileUrl: d.profile.profileUrl ?? p.profileUrl,
                    personProfile: d.profile.personProfile,
                  }
                : p,
            ),
          };
        });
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

  const filteredPosts = useMemo(() => {
    const posts = profileDetail?.posts || [];
    const fromMs = filterDateFrom ? Date.parse(`${filterDateFrom}T00:00:00`) : null;
    const toMs = filterDateTo ? Date.parse(`${filterDateTo}T23:59:59.999`) : null;
    const keyword = postQuery.trim().toLowerCase();
    const score = (p: StudioPost) =>
      rank === 'likes'
        ? postLikes(p)
        : rank === 'comments'
          ? postComments(p)
          : rank === 'shares'
            ? postReshares(p)
            : (postPublishedMs(p) ?? 0);
    return posts
      .filter((p) => {
        if (
          keyword &&
          ![p.bodyText, p.abstractSummary].some((text) => text?.toLowerCase().includes(keyword))
        )
          return false;
        if (filterMinLikes > 0 && postLikes(p) < filterMinLikes) return false;
        if (filterMinComments > 0 && postComments(p) < filterMinComments) return false;
        if (filterMinReshares > 0 && postReshares(p) < filterMinReshares) return false;
        if (fromMs != null || toMs != null) {
          const published = postPublishedMs(p);
          if (published == null) return false;
          if (fromMs != null && Number.isFinite(fromMs) && published < fromMs) return false;
          if (toMs != null && Number.isFinite(toMs) && published > toMs) return false;
        }
        return true;
      })
      .sort((a, b) => score(b) - score(a));
  }, [
    postQuery,
    rank,
    profileDetail?.posts,
    filterDateFrom,
    filterDateTo,
    filterMinLikes,
    filterMinComments,
    filterMinReshares,
  ]);

  const creators = useMemo(
    () =>
      profiles
        .map((profile) => {
          const identity = profileIdentity(
            {
              ...profile,
              personProfile: profile.personProfile || {},
              historicalImportLimit: 200,
            } as StudioProfileDetail['profile'],
            personFields(profile.personProfile),
          );
          return {
            profile,
            identity,
            count: readiness?.profiles.find((r) => r.id === profile.id)?.postCount ?? 0,
          };
        })
        .filter(
          ({ profile, identity }) =>
            (network === 'all' || profile.platform === network) &&
            [identity.name, identity.headline, profile.profileUrl]
              .join(' ')
              .toLowerCase()
              .includes(creatorQuery.trim().toLowerCase()),
        ),
    [profiles, readiness, network, creatorQuery],
  );

  const postPageCount = Math.max(1, Math.ceil(filteredPosts.length / postPageSize) || 1);
  const safePostPage = Math.min(postPage, postPageCount - 1);
  const pagedPosts = useMemo(() => {
    const start = safePostPage * postPageSize;
    return filteredPosts.slice(start, start + postPageSize);
  }, [filteredPosts, safePostPage, postPageSize]);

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
  const currentCompany = person.currentPosition
    ? fieldStr(person.currentPosition, 'company', 'companyName')
    : fieldStr(person.experience[0] || {}, 'company', 'companyName');
  const school = fieldStr(person.education[0] || {}, 'school', 'name');

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1400px] flex-col">
      <header className="flex flex-wrap items-start justify-between gap-4 pb-5">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Research Studio
          </h1>
          <p className="text-[13px] leading-5 text-zinc-500">
            Track creators, filter their posts and export a Content Pack for Claude or ChatGPT.
          </p>
          {readiness?.syncStatus ? (
            <p
              className={cn(
                'mt-1 text-[12px] leading-5',
                readiness.syncStatus.isStale ||
                  readiness.syncStatus.freshness === 'waiting_for_extension'
                  ? 'text-amber-700'
                  : 'text-emerald-700',
              )}
              title={readiness.syncPromise || readiness.syncStatus.promise}
            >
              <span className="font-medium">{readiness.syncStatus.label}</span>
              {' · '}
              {readiness.syncStatus.detail}
            </p>
          ) : null}
          <p className="mt-0.5 max-w-xl text-[11px] leading-4 text-zinc-400">
            {readiness?.syncPromise ||
              'Refreshes daily when your GrowSeeker extension is connected. Optional TinyFish cloud backfill is separate.'}
          </p>
        </div>
        <button
          type="button"
          className={cn(
            'rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60',
            connectReady
              ? 'bg-brand-main text-white hover:opacity-90'
              : 'cursor-not-allowed bg-zinc-100 text-zinc-400 opacity-70',
          )}
          disabled={!connectReady}
          title={
            connectReady
              ? 'Open setup guide and download Content Pack'
              : 'Complete Extension, About you, and Profiles first'
          }
          onClick={() => setPackGuideOpen(true)}
        >
          Download Content Pack
        </button>
      </header>

      <ContentPackGuideModal
        open={packGuideOpen}
        downloading={connecting}
        onClose={() => {
          if (!connecting) setPackGuideOpen(false);
        }}
        onDownload={async () => {
          setConnecting(true);
          try {
            await downloadStudioContentPack(`${studio.slug}-content-pack.zip`);
            toast.success('Content Pack downloaded');
          } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Download failed — finish required steps');
          } finally {
            setConnecting(false);
          }
        }}
      />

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
            disabled={attesting}
            className="text-[11px] font-medium text-brand-main underline underline-offset-2 hover:opacity-80 disabled:opacity-50"
            onClick={async () => {
              setAttesting(true);
              try {
                await attestExtensionSync(studio.id);
                toast.success('Extension attested');
                await reload();
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Attestation failed');
              } finally {
                setAttesting(false);
              }
            }}
          >
            {attesting ? 'Attesting…' : 'Attest extension'}
          </button>
        ) : null}
      </div>

      <nav aria-label="Workspace sections" className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-zinc-200">
        {(
          [
            ['profiles', 'Profiles'],
            ['patterns', pro?'Patterns':'Patterns · Pro'],
            ['discovery', pro?'Opportunities':'Opportunities · Pro'],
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

      {!pro&&(tab==='patterns'||tab==='discovery')?<Upgrade title="Discover patterns and opportunities">Compare creators and find gaps in the topics they cover with Pro.</Upgrade>:tab === 'discovery' ? <Discovery /> : tab === 'patterns' ? <CreatorPatterns /> : tab === 'profiles' ? (
        <div className="flex min-w-0 flex-1 flex-col items-stretch gap-6 pt-6 lg:flex-row lg:items-start lg:gap-8">
          {/* Left rail — Stitch asymmetric master-detail */}
          <aside className="flex w-full shrink-0 flex-col gap-5 rounded-lg border border-zinc-200/80 bg-white p-4 lg:w-[300px] lg:self-start shadow-sm">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              Creator watchlist{' '}
              <span className="ml-1 rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700">
                {profiles.length}
              </span>
            </h2>
            <form
              className="flex items-center overflow-hidden rounded-md border border-zinc-200 bg-white transition-all focus-within:border-brand-main focus-within:ring-2 focus-within:ring-brand-main/15"
              onSubmit={async (e) => {
                e.preventDefault();
                setAdding(true);
                try {
                  const pasted = await pasteProfile(studio.id, {
                    profileUrl: profileUrl.trim(),
                  });
                  const profile = pasted.profile;
                  window.dispatchEvent(new Event('tour:research'));
                  setQueuingScrapeId(profile.id);
                  setProfileUrl('');
                  setCreatorQuery('');
                  setNetwork('all');

                  // Guarantee scrape starts — retry enqueue if paste didn't queue one.
                  let sync = pasted.sync;
                  if (!sync?.id) {
                    try {
                      sync = await syncProfile(studio.id, profile.id);
                    } catch (syncErr: any) {
                      toast.error(
                        syncErr?.response?.data?.message ||
                          pasted.syncError ||
                          'Profile added, but scrape did not start',
                      );
                    }
                  }

                  const syncStatus = String(sync?.status || '').toLowerCase();
                  toast.success(
                    syncStatus === 'queued' || syncStatus === 'awaiting_extension'
                      ? 'Profile added — scrape queued'
                      : syncStatus === 'running'
                        ? 'Profile added — scraping…'
                        : sync
                          ? 'Profile added — scrape started'
                          : 'Profile added',
                  );

                  // Wake Research Studio scrape drain (LI + X) — not campaign outbox.
                  void flushResearchOutbox(3500);
                  window.setTimeout(() => void flushResearchOutbox(3500), 4000);

                  await reload();
                  setSelectedProfileId(profile.id);
                } catch (err: any) {
                  toast.error(err?.response?.data?.message || 'Add failed');
                } finally {
                  setQueuingScrapeId(null);
                  setAdding(false);
                }
              }}
            >
              <input
                className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-0 disabled:opacity-60"
                data-practice="research" placeholder="Paste LinkedIn or X profile URL..."
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                disabled={adding}
                required
              />
              <button
                type="submit"
                disabled={adding}
                className="shrink-0 border-l border-zinc-200 px-3 py-2 text-xs font-medium text-brand-main hover:bg-zinc-50 disabled:opacity-50"
              >
                {adding ? 'Queuing…' : 'Add'}
              </button>
            </form>

            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Engagement filter
              </p>
              <p className="text-[12px] leading-4 text-zinc-500">Drop posts below both thresholds</p>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-zinc-500">Min likes</span>
                  <input
                    type="number"
                    min={MIN_LIKES_FLOOR}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                    value={minLikes}
                    onChange={(e) =>
                      setMinLikes(
                        Math.max(MIN_LIKES_FLOOR, Math.floor(Number(e.target.value) || MIN_LIKES_FLOOR)),
                      )
                    }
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
                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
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

            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Scan mode</p>
              <p className="text-[12px] leading-4 text-zinc-500">
                Silent keeps your current tab. Assisted may briefly focus LinkedIn/X if the background
                scan cannot hydrate.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(['silent', 'assisted'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    disabled={savingScanMode}
                    className={cn(
                      'rounded-md border px-2.5 py-1.5 text-xs font-medium capitalize',
                      scanMode === mode
                        ? 'border-brand-main bg-brand-main/10 text-brand-main'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50',
                    )}
                    onClick={async () => {
                      if (mode === scanMode) return;
                      setSavingScanMode(true);
                      try {
                        const next = await setResearchScanMode(mode);
                        setScanMode(next);
                        toast.success(
                          next === 'assisted'
                            ? 'Assisted scan on — tab may focus if needed'
                            : 'Silent scan on — current tab stays put',
                        );
                      } catch {
                        toast.error('Could not save scan mode. Reload the GrowSeeker extension.');
                      } finally {
                        setSavingScanMode(false);
                      }
                    }}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <input
                type="search"
                aria-label="Search saved creators"
                value={creatorQuery}
                onChange={(e) => setCreatorQuery(e.target.value)}
                placeholder="Search by name, role or URL"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:outline-blue-500"
              />
              <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
                {['all', 'linkedin', 'x'].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNetwork(n)}
                    aria-pressed={network === n}
                    className={cn(
                      'flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold',
                      network === n ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600',
                    )}
                  >
                    {n === 'all' ? 'All' : n === 'linkedin' ? 'LinkedIn' : 'X'}
                  </button>
                ))}
              </div>
            </div>
            <div className="max-h-[min(55vh,580px)] space-y-2 overflow-y-auto">
              {creators.length === 0 ? (
                <p className="p-4 text-sm text-slate-500">
                  {profiles.length
                    ? 'No creators match this search.'
                    : 'Add a LinkedIn or X profile URL to start your watchlist.'}
                </p>
              ) : (
                creators.map(({ profile: p, identity: railId, count }) => {
                  const selected = selectedProfileId === p.id;
                  const railName = railId.name;
                  const railSync = latestSyncForProfile(syncRuns, p.id);
                  const railBusy = isScrapeBusy({
                    queuing: queuingScrapeId === p.id,
                    syncStatus: railSync?.status,
                    sourceStatus: p.sourceStatus,
                  });
                  const railScrape = scrapeActionLabel({
                    queuing: queuingScrapeId === p.id,
                    syncStatus: railSync?.status,
                    sourceStatus: p.sourceStatus,
                    idleLabel: `${count} posts`,
                  });
                  const chrome = platformChrome(p.platform);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedProfileId(p.id)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl border border-slate-200 border-l-[3px] px-3 py-3 text-left transition-colors',
                        selected ? chrome.railSelected : chrome.railIdle,
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-medium',
                          selected ? chrome.avatarSelected : chrome.avatarIdle,
                        )}
                      >
                        <ResearchAvatar
                          src={railId.avatarUrl}
                          name={railName}
                          className="flex h-full w-full items-center justify-center"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-zinc-900">
                          {railName}
                        </span>
                        {shortProfileUrl(railId.profileUrl || p.profileUrl) ? (
                          <span className="block truncate text-[11px] text-zinc-400">
                            {shortProfileUrl(railId.profileUrl || p.profileUrl)}
                          </span>
                        ) : null}
                        <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-zinc-500">
                          <span
                            className={cn(
                              'rounded px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide',
                              chrome.badge,
                            )}
                          >
                            {platformLabel(p.platform)}
                          </span>
                          <span className="text-zinc-300">·</span>
                          <span
                            className={cn(
                              railBusy ? 'font-medium text-amber-700' : '',
                              isAttentionStatus(p.sourceStatus) && !railBusy
                                ? 'font-medium text-red-600'
                                : '',
                            )}
                          >
                            {railBusy ||
                            isAttentionStatus(p.sourceStatus) ||
                            isAttentionStatus(railSync?.status)
                              ? railScrape
                              : `${count} posts`}
                          </span>
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Main pane */}
          <section className="flex min-h-[420px] min-w-0 flex-1 flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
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
                    <span
                      className={cn(
                        'rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide',
                        platformChrome(profileDetail.profile.platform).badge,
                      )}
                    >
                      {platformLabel(profileDetail.profile.platform)} profile
                    </span>
                    <span>{profileDetail.postCount} posts</span>
                    {(() => {
                      const run = latestSyncForProfile(syncRuns, profileDetail.profile.id);
                      const busy = isScrapeBusy({
                        queuing: queuingScrapeId === profileDetail.profile.id,
                        syncStatus: run?.status,
                        sourceStatus: profileDetail.profile.sourceStatus,
                      });
                      const failed =
                        !busy &&
                        ((run?.status || '').toLowerCase() === 'failed' ||
                          isAttentionStatus(run?.status) ||
                          isAttentionStatus(profileDetail.profile.sourceStatus));
                      if (!busy && !failed) return null;
                      const label = scrapeActionLabel({
                        queuing: queuingScrapeId === profileDetail.profile.id,
                        syncStatus: run?.status,
                        sourceStatus: profileDetail.profile.sourceStatus,
                      });
                      return (
                        <span
                          className={cn(
                            'rounded-md border px-2 py-0.5 text-[11px] font-medium',
                            failed
                              ? 'border-red-200 bg-red-50 text-red-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800',
                          )}
                          title={failed ? run?.errorMessage || undefined : undefined}
                        >
                          {label}
                        </span>
                      );
                    })()}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(() => {
                      const pid = profileDetail.profile.id;
                      const run = latestSyncForProfile(syncRuns, pid);
                      const busy = isScrapeBusy({
                        queuing: queuingScrapeId === pid,
                        syncStatus: run?.status,
                        sourceStatus: profileDetail.profile.sourceStatus,
                      });
                      const label = scrapeActionLabel({
                        queuing: queuingScrapeId === pid,
                        syncStatus: run?.status,
                        sourceStatus: profileDetail.profile.sourceStatus,
                      });
                      return (
                        <button
                          type="button"
                          disabled={busy || deletingProfile}
                          className="rounded-md border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
                          onClick={async () => {
                            setQueuingScrapeId(pid);
                            try {
                              const runRes = await syncProfile(studio.id, pid);
                              const st = (runRes?.status || '').toLowerCase();
                              toast.success(
                                st === 'running'
                                  ? 'Scraping…'
                                  : st === 'awaiting_extension' || st === 'queued'
                                    ? 'Re-scrape queued'
                                    : 'Re-scrape started',
                              );
                              void flushResearchOutbox(3500);
                              window.setTimeout(() => void flushResearchOutbox(3500), 4000);
                              await reload();
                              setProfileDetail(await getStudioProfileDetail(pid));
                            } catch (err: any) {
                              toast.error(err?.response?.data?.message || 'Sync failed');
                            } finally {
                              setQueuingScrapeId(null);
                            }
                          }}
                        >
                          {label}
                        </button>
                      );
                    })()}
                    <button
                      type="button"
                      disabled={deletingProfile || queuingScrapeId === profileDetail.profile.id}
                      className="rounded-md border border-red-200 bg-white px-3.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                      onClick={async () => {
                        const label =
                          identity.name || profileDetail.profile.displayName || 'this profile';
                        if (
                          !window.confirm(
                            `Delete “${label}” and all scraped posts for it? This cannot be undone.`,
                          )
                        ) {
                          return;
                        }
                        setDeletingProfile(true);
                        try {
                          await deleteProfile(studio.id, profileDetail.profile.id);
                          toast.success('Profile deleted');
                          setSelectedProfileId(null);
                          setProfileDetail(null);
                          await reload();
                        } catch (err: any) {
                          toast.error(err?.response?.data?.message || 'Delete failed');
                        } finally {
                          setDeletingProfile(false);
                        }
                      }}
                    >
                      {deletingProfile ? 'Deleting…' : 'Delete profile'}
                    </button>
                  </div>
                </div>

                {/* Profile identity card — no cover */}
                <div className="rounded-xl border border-zinc-200 bg-white px-5 py-5 sm:px-6">
                  <div className="flex items-start gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-zinc-100 text-base font-semibold text-zinc-600 sm:h-[72px] sm:w-[72px]">
                      <ResearchAvatar
                        src={identity.avatarUrl}
                        name={identity.name}
                        className="flex h-full w-full items-center justify-center"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="text-xl font-semibold leading-7 tracking-tight text-zinc-900">
                          {identity.name}
                        </h2>
                        {identity.profileUrl || profileDetail.profile.profileUrl ? (
                          <a
                            href={identity.profileUrl || profileDetail.profile.profileUrl || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-main hover:underline"
                            title={identity.profileUrl || profileDetail.profile.profileUrl || undefined}
                          >
                            <span className="max-w-[16rem] truncate sm:max-w-[22rem]">
                              {shortProfileUrl(identity.profileUrl || profileDetail.profile.profileUrl)}
                            </span>
                            <span aria-hidden className="shrink-0 text-zinc-400">
                              ↗
                            </span>
                          </a>
                        ) : null}
                      </div>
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
                      {currentCompany || school ? (
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-medium text-zinc-800">
                          {currentCompany ? <span>{currentCompany}</span> : null}
                          {school ? <span>{school}</span> : null}
                        </div>
                      ) : null}
                      {!person.hasAny && !identity.avatarUrl ? (
                        <p className="mt-3 text-sm text-zinc-400">
                          Person details will appear after the next successful scrape.
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Posts feed — filter, paginate, select, export */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                        Research posts
                      </h3>
                      <p className="mt-0.5 text-[12px] text-zinc-500">
                        Showing {pagedPosts.length} of {filteredPosts.length}
                        {filteredPosts.length !== profileDetail.posts.length
                          ? ` (filtered from ${profileDetail.posts.length})`
                          : ''}
                        {selectedPostIds.size > 0 ? ` · ${selectedPostIds.size} selected` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1.5 text-[12px] text-zinc-600">
                        <span>Per page</span>
                        <select
                          className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                          value={postPageSize}
                          onChange={(e) => {
                            setPostPageSize(Number(e.target.value) as PostPageSize);
                            setPostPage(0);
                          }}
                        >
                          <option value={5}>5</option>
                          <option value={10}>10</option>
                          <option value={20}>20</option>
                        </select>
                      </label>
                      <button
                        type="button"
                        className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40"
                        disabled={filteredPosts.length === 0}
                        onClick={() => setSelectedPostIds(new Set(filteredPosts.map((p) => p.id)))}
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40"
                        disabled={selectedPostIds.size === 0}
                        onClick={() => setSelectedPostIds(new Set())}
                      >
                        Deselect
                      </button>
                      <button
                        type="button"
                        className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-brand-main hover:bg-zinc-50 disabled:opacity-40"
                        disabled={selectedPostIds.size === 0 || exportingCsv}
                        onClick={() => {
                          const selected = filteredPosts.filter((p) => selectedPostIds.has(p.id));
                          if (!selected.length) {
                            toast.error('Select at least one post to export');
                            return;
                          }
                          setExportingCsv(true);
                          try {
                            exportPostsCsv(selected, {
                              profileName: identity.name,
                              profileUrl: identity.profileUrl || profileDetail.profile.profileUrl,
                            });
                            toast.success(
                              `Exported ${selected.length} post${selected.length === 1 ? '' : 's'}`,
                            );
                          } finally {
                            window.setTimeout(() => setExportingCsv(false), 400);
                          }
                        }}
                      >
                        {exportingCsv ? 'Exporting…' : 'Export CSV'}
                      </button>
                    </div>
                  </div>

                  {selectedPostIds.size > 0 && (
                    <SelectionDraft
                      posts={profileDetail.posts.filter(p => selectedPostIds.has(p.id))}
                      onAnalysis={(id, semanticAnalysis) => setProfileDetail(prev => prev && ({
                        ...prev, posts: prev.posts.map(p => p.id === id ? {...p, semanticAnalysis} : p),
                      }))}
                    />
                  )}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      ['Matching posts', filteredPosts.length],
                      ['Likes', filteredPosts.reduce((sum, p) => sum + postLikes(p), 0)],
                      ['Comments', filteredPosts.reduce((sum, p) => sum + postComments(p), 0)],
                      ['Reshares', filteredPosts.reduce((sum, p) => sum + postReshares(p), 0)],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-3"
                      >
                        <p className="text-xs font-medium text-slate-600">{label}</p>
                        <p className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
                          {value.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="search"
                      aria-label="Search creator posts"
                      value={postQuery}
                      onChange={(e) => {
                        setPostQuery(e.target.value);
                        setPostPage(0);
                      }}
                      placeholder="Search this creator’s posts"
                      className="h-10 min-w-40 flex-1 rounded-xl border border-slate-200 px-3 text-sm focus:outline-blue-500"
                    />
                    <select
                      aria-label="Sort research posts"
                      value={rank}
                      onChange={(e) => {
                        setRank(e.target.value);
                        setPostPage(0);
                      }}
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="recent">Newest first</option>
                      <option value="comments">Most comments</option>
                      <option value="likes">Most likes</option>
                      <option value="shares">Most reshares</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3 2xl:grid-cols-6">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-zinc-500">From</span>
                      <input
                        type="date"
                        className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                        value={filterDateFrom}
                        onChange={(e) => {
                          setFilterDateFrom(e.target.value);
                          setPostPage(0);
                        }}
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-zinc-500">To</span>
                      <input
                        type="date"
                        className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                        value={filterDateTo}
                        onChange={(e) => {
                          setFilterDateTo(e.target.value);
                          setPostPage(0);
                        }}
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-zinc-500">Min likes</span>
                      <input
                        type="number"
                        min={0}
                        className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                        value={filterMinLikes}
                        onChange={(e) => {
                          setFilterMinLikes(Math.max(0, Math.floor(Number(e.target.value) || 0)));
                          setPostPage(0);
                        }}
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-zinc-500">Min comments</span>
                      <input
                        type="number"
                        min={0}
                        className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                        value={filterMinComments}
                        onChange={(e) => {
                          setFilterMinComments(Math.max(0, Math.floor(Number(e.target.value) || 0)));
                          setPostPage(0);
                        }}
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-medium text-zinc-500">Min reshares</span>
                      <input
                        type="number"
                        min={0}
                        className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[13px] text-zinc-900 focus:border-brand-main focus:outline-none focus:ring-2 focus:ring-brand-main/15"
                        value={filterMinReshares}
                        onChange={(e) => {
                          setFilterMinReshares(Math.max(0, Math.floor(Number(e.target.value) || 0)));
                          setPostPage(0);
                        }}
                      />
                    </label>
                    <div className="flex items-end">
                      <button
                        type="button"
                        className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                        onClick={() => {
                          setPostQuery('');
                          setFilterDateFrom('');
                          setFilterDateTo('');
                          setFilterMinLikes(0);
                          setFilterMinComments(0);
                          setFilterMinReshares(0);
                          setPostPage(0);
                        }}
                      >
                        Clear filters
                      </button>
                    </div>
                  </div>

                  {profileDetail.posts.length === 0 ? (
                    <div className="rounded-lg border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
                      {(() => {
                        const run = latestSyncForProfile(syncRuns, profileDetail.profile.id);
                        const busy = isScrapeBusy({
                          queuing: queuingScrapeId === profileDetail.profile.id,
                          syncStatus: run?.status,
                          sourceStatus: profileDetail.profile.sourceStatus,
                        });
                        const failed =
                          !busy &&
                          ((run?.status || '').toLowerCase() === 'failed' ||
                            isAttentionStatus(run?.status) ||
                            isAttentionStatus(profileDetail.profile.sourceStatus));
                        const errText = (run?.errorMessage || '').trim();
                        if (busy) {
                          return (
                            <p>
                              {scrapeActionLabel({
                                queuing: queuingScrapeId === profileDetail.profile.id,
                                syncStatus: run?.status,
                                sourceStatus: profileDetail.profile.sourceStatus,
                              })}{' '}
                              Keep the extension signed in on LinkedIn/X.
                            </p>
                          );
                        }
                        if (failed) {
                          return (
                            <div className="space-y-2">
                              <p className="font-medium text-red-700">Scrape failed</p>
                              <p className="text-red-600/90">
                                {errText ||
                                  'No posts were captured. Keep the extension signed in on X, reload the extension, then Retry scrape.'}
                              </p>
                            </div>
                          );
                        }
                        return <p>No posts yet. Keep the extension signed in, or Re-scrape.</p>;
                      })()}
                    </div>
                  ) : filteredPosts.length === 0 ? (
                    <p className="rounded-lg border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
                      No posts match these filters. Clear filters or widen the range.
                    </p>
                  ) : (
                    <>
                      <div className="grid items-start gap-4 2xl:grid-cols-2">
                        {pagedPosts.map((post) => (
                          <ResearchLinkedInPostCard
                            key={post.id}
                            post={post}
                            platform={profileDetail.profile.platform}
                            selectable
                            selected={selectedPostIds.has(post.id)}
                            onSelectedChange={(checked) => {
                              setSelectedPostIds((prev) => {
                                const next = new Set(prev);
                                if (checked) next.add(post.id);
                                else next.delete(post.id);
                                return next;
                              });
                            }}
                            author={resolvePostAuthor(post, profileDetail.profile, {
                              displayName: identity.name,
                              headline: identity.headline,
                              avatarUrl: identity.avatarUrl,
                            })}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[12px] text-zinc-500">
                          Page {safePostPage + 1} of {postPageCount}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40"
                            disabled={safePostPage <= 0}
                            onClick={() => setPostPage(Math.max(0, safePostPage - 1))}
                          >
                            Previous
                          </button>
                          <button
                            type="button"
                            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40"
                            disabled={safePostPage >= postPageCount - 1}
                            onClick={() => setPostPage(Math.min(postPageCount - 1, safePostPage + 1))}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </>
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
                              return (
                                arr.findIndex(
                                  (r) =>
                                    `${fieldStr(r, 'title')}|${fieldStr(r, 'company')}|${fieldStr(r, 'dateRange')}` ===
                                    key,
                                ) === i
                              );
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
                                {[
                                  fieldStr(row, 'issuer'),
                                  fieldStr(row, 'issued'),
                                  fieldStr(row, 'expires'),
                                ]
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
                                {[
                                  fieldStr(row, 'issuedBy', 'issuer'),
                                  fieldStr(row, 'issuedAt', 'issuedOn'),
                                ]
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
                              {fieldStr(row, 'proficiency') ? ` · ${fieldStr(row, 'proficiency')}` : ''}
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
                  Source of truth for brand files in the Content Pack. Import workspace profile once if
                  empty.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={importingBrand || savingAbout}
                  className="rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-50"
                  onClick={async () => {
                    setImportingBrand(true);
                    try {
                      const result = await importWorkspaceProfileIntoStudio();
                      if (result.imported) {
                        setAboutMd(result.selfMarkdown);
                        toast.success('Imported workspace profile into About you');
                        await reload();
                      } else {
                        toast.message('About you already has content — left unchanged');
                      }
                    } catch (err: any) {
                      toast.error(err?.response?.data?.message || 'Import failed');
                    } finally {
                      setImportingBrand(false);
                    }
                  }}
                >
                  {importingBrand ? 'Importing…' : 'Import workspace profile'}
                </button>
                <label
                  className={cn(
                    'rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50',
                    uploadingAbout ? 'pointer-events-none opacity-50' : 'cursor-pointer',
                  )}
                >
                  {uploadingAbout ? 'Loading…' : 'Upload .md'}
                  <input
                    type="file"
                    accept=".md,text/markdown,text/plain"
                    className="hidden"
                    disabled={uploadingAbout || savingAbout}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingAbout(true);
                      try {
                        const text = await file.text();
                        setAboutMd(text);
                        toast.success('MD loaded — save to store');
                      } catch {
                        toast.error('Failed to read file');
                      } finally {
                        setUploadingAbout(false);
                        e.target.value = '';
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={savingAbout || uploadingAbout}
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
