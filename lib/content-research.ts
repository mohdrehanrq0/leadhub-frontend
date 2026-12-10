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
};

export type ContentProject = {
  id: string;
  name: string;
  slug: string;
  authorName?: string | null;
  targetAudience?: string | null;
  contentPillars?: string[];
  platforms?: string[];
  currentSkillVersionId?: string | null;
  researchLinks?: Array<{ research: ResearchProject; link: { relevanceWeight: number } }>;
  knowledge?: Array<{ id: string; title: string; sourceType: string; bodyText?: string | null }>;
};

export async function listResearchProjects() {
  const { data } = await api.get('/api/content-research/research-projects');
  return data.data as ResearchProject[];
}

export async function getResearchProject(id: string) {
  const { data } = await api.get(`/api/content-research/research-projects/${id}`);
  return data.data as ResearchProject;
}

export async function createResearchProject(body: {
  name: string;
  niche: string;
  targetAudience: string;
  description?: string;
  topicsInclude?: string[];
}) {
  const { data } = await api.post('/api/content-research/research-projects', body);
  return data.data as ResearchProject;
}

export async function attestExtensionSync(id: string) {
  const { data } = await api.post(`/api/content-research/research-projects/${id}/attest-extension-sync`);
  return data.data as ResearchProject;
}

export async function addProfile(
  projectId: string,
  body: {
    platform: string;
    displayName: string;
    profileUrl?: string;
    sourceMethod?: string;
    enableTracking?: boolean;
    topics?: string[];
  },
) {
  const { data } = await api.post(`/api/content-research/research-projects/${projectId}/profiles`, body);
  return data.data as ReferenceProfile;
}

export async function syncProfile(projectId: string, profileId: string) {
  const { data } = await api.post(
    `/api/content-research/research-projects/${projectId}/profiles/${profileId}/sync`,
  );
  return data.data;
}

export async function refreshResearch(projectId: string, force = false) {
  const { data } = await api.post(`/api/content-research/research-projects/${projectId}/refresh`, {
    force,
  });
  return data.data;
}

export async function getSnapshot(projectId: string) {
  const { data } = await api.get(`/api/content-research/research-projects/${projectId}/snapshot`);
  return data.data;
}

export async function exportResearch(projectId: string) {
  const { data } = await api.get(`/api/content-research/research-projects/${projectId}/export`);
  return data.data;
}

export async function listContentProjects() {
  const { data } = await api.get('/api/content-research/content-projects');
  return data.data as ContentProject[];
}

export async function getContentProject(id: string) {
  const { data } = await api.get(`/api/content-research/content-projects/${id}`);
  return data.data as ContentProject;
}

export async function createContentProjectFromResearch(
  researchProjectId: string,
  body?: { name?: string; authorName?: string },
) {
  const { data } = await api.post(
    `/api/content-research/content-projects/from-research/${researchProjectId}`,
    body || {},
  );
  return data.data as ContentProject;
}

export async function updateContentProject(id: string, body: Record<string, unknown>) {
  const { data } = await api.patch(`/api/content-research/content-projects/${id}`, body);
  return data.data as ContentProject;
}

export async function addKnowledge(
  id: string,
  body: { sourceType: string; title: string; bodyText?: string },
) {
  const { data } = await api.post(`/api/content-research/content-projects/${id}/knowledge`, body);
  return data.data;
}

export async function generateSkill(id: string) {
  const { data } = await api.post(`/api/content-research/content-projects/${id}/skills/generate`);
  return data.data;
}

export async function exportSkill(id: string) {
  const { data } = await api.get(`/api/content-research/content-projects/${id}/skills/export`);
  return data.data;
}

export async function prepareContext(body: {
  content_project_id: string;
  topic: string;
  format: string;
  refresh_policy?: string;
}) {
  const { data } = await api.post('/api/content-research/prepare-content-creation-context', body);
  return data.data;
}

export async function draftLinkedIn(id: string, body: { topic: string; format?: string }) {
  const { data } = await api.post(`/api/content-research/content-projects/${id}/draft-linkedin`, body);
  return data.data;
}

export async function listAdapters() {
  const { data } = await api.get('/api/content-research/adapters');
  return data.data;
}
