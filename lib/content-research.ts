import api from '@/lib/api';

export type ResearchProject = {
  id: string;
  name: string;
  slug: string;
  niche: string;
  targetAudience: string;
  status: string;
  readinessState: string;
  lastSuccessfulSyncAt?: string | null;
  extensionSyncAttestedAt?: string | null;
  topicsInclude?: string[];
  authorName?: string | null;
  authorPositioning?: string | null;
  voiceProfile?: Record<string, unknown>;
  authorProfileCompletedAt?: string | null;
  selfMarkdown?: string | null;
  selfMarkdownUpdatedAt?: string | null;
  settings?: Record<string, unknown>;
  /** Project-level engagement gates (also mirrored in settings). */
  minLikes?: number;
  minComments?: number;
  profiles?: ReferenceProfile[];
  readiness?: {
    readinessState: string;
    usableProfileCount: number;
    usablePostCount: number;
    ready: boolean;
    exploratory?: boolean;
  };
};

export type ReferenceProfile = {
  id: string;
  platform: string;
  displayName: string;
  profileUrl?: string | null;
  sourceMethod: string;
  watchlistStatus: string;
  sourceStatus: string;
  permissionStatus: string;
  trackingEnabled: boolean;
  lastSuccessfulSyncAt?: string | null;
  personProfile?: Record<string, unknown>;
};

export type StudioGate = {
  id: 'extension_attested' | 'self_markdown' | 'reference_profiles';
  label: string;
  complete: boolean;
  detail?: string;
};

export type StudioReadiness = {
  studioId: string;
  connectReady: boolean;
  gates: StudioGate[];
  selfMarkdownLength: number;
  profiles: Array<{
    id: string;
    displayName: string;
    platform: string;
    postCount: number;
    lastSuccessfulSyncAt?: string | null;
  }>;
};

export type StudioProfileDetail = {
  profile: {
    id: string;
    platform: string;
    displayName: string;
    profileUrl?: string | null;
    personProfile: Record<string, unknown>;
    sourceStatus: string;
    lastSuccessfulSyncAt?: string | null;
    historicalImportLimit: number;
  };
  posts: Array<{
    id: string;
    providerPostId?: string | null;
    sourceUrl: string | null;
    publishedAt: string | null;
    contentType: string | null;
    bodyText: string | null;
    abstractSummary: string | null;
    media: Array<{
      url?: string;
      sourceUrl?: string;
      kind?: string;
      name?: string;
      mimeType?: string;
      width?: number | null;
      height?: number | null;
    }>;
    metrics: {
      likes: number | null;
      comments: number | null;
      reposts: number | null;
      shares?: number | null;
      impressions: number | null;
      reactions?: number | null;
      reactionBreakdown?: Array<{ type: string; count: number }>;
    };
    engagement?: {
      likes: number | null;
      comments: number | null;
      shares: number | null;
      reactions: Array<{ type: string; count: number }>;
    };
    entityId?: string | null;
    shareUrn?: string | null;
    shareLinkedinUrl?: string | null;
    postedAtTimestamp?: number | null;
    postedAgoText?: string | null;
    headerText?: string | null;
    contentAttributes?: Array<{
      start?: number | null;
      length?: number | null;
      type?: string | null;
      hyperlink?: string | null;
      text?: string | null;
    }>;
    author?: {
      id?: string | null;
      name?: string | null;
      publicIdentifier?: string | null;
      headline?: string | null;
      linkedinUrl?: string | null;
      avatarUrl?: string | null;
    } | null;
  }>;
  postCount: number;
};

export async function getResearchStudio() {
  const { data } = await api.get('/api/content-research/studio');
  return data.data as ResearchProject;
}

export async function getStudioReadiness() {
  const { data } = await api.get('/api/content-research/studio/readiness');
  return data.data as StudioReadiness;
}

export async function saveStudioSelfMarkdown(markdown: string) {
  const { data } = await api.put('/api/content-research/studio/self-markdown', { markdown });
  return data.data as ResearchProject;
}

export async function getStudioProfileDetail(profileId: string) {
  const { data } = await api.get(`/api/content-research/studio/profiles/${profileId}`);
  return data.data as StudioProfileDetail;
}

export async function downloadStudioConnectPack(filenameHint?: string) {
  const res = await api.get('/api/content-research/studio/connect-pack', {
    responseType: 'blob',
  });
  const blob = new Blob([res.data], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filenameHint || 'research-studio-connect.zip';
  a.click();
  URL.revokeObjectURL(url);
}

export async function attestExtensionSync(id: string) {
  const { data } = await api.post(`/api/content-research/research-projects/${id}/attest-extension-sync`);
  return data.data as ResearchProject;
}

export async function pasteProfile(projectId: string, body: { profileUrl: string; displayName?: string }) {
  const { data } = await api.post(
    `/api/content-research/research-projects/${projectId}/profiles/paste`,
    body,
  );
  return data.data as { profile: ReferenceProfile; sync: unknown };
}

export async function syncProfile(projectId: string, profileId: string) {
  const { data } = await api.post(
    `/api/content-research/research-projects/${projectId}/profiles/${profileId}/sync`,
  );
  return data.data;
}

export async function updateEngagementFilters(
  projectId: string,
  body: { minLikes: number; minComments: number },
) {
  const { data } = await api.patch(`/api/content-research/research-projects/${projectId}`, body);
  return data.data as ResearchProject & { pruned?: { deleted: number } };
}

export async function refreshResearch(projectId: string, force = false) {
  const { data } = await api.post(`/api/content-research/research-projects/${projectId}/refresh`, {
    force,
  });
  return data.data;
}

/** @deprecated multi-research list — prefer getResearchStudio() */
export async function listResearchProjects() {
  const { data } = await api.get('/api/content-research/research-projects');
  return data.data as ResearchProject[];
}

export async function getResearchProject(id: string) {
  const { data } = await api.get(`/api/content-research/research-projects/${id}`);
  return data.data as ResearchProject;
}

export type ContentProject = {
  id: string;
  name: string;
  slug: string;
  researchLinks?: Array<{ research: ResearchProject; link: { relevanceWeight: number } }>;
};

export async function getContentProject(id: string) {
  const { data } = await api.get(`/api/content-research/content-projects/${id}`);
  return data.data as ContentProject;
}
