import api from '@/lib/api';
import { flushLinkedInOutbox } from '@/lib/flush-linkedin-outbox';

export type PostAutomationStatus = 'draft' | 'active' | 'paused' | 'completed';

export type PostAutomationLeadStatus =
  | 'detected'
  | 'checking'
  | 'public_reply_connected'
  | 'public_reply_not_connected'
  | 'invite_sent'
  | 'dm_pending'
  | 'dm_sent'
  | 'skipped'
  | 'failed';

export type PostAutomationStats = {
  matched: number;
  invitesSent: number;
  dmsPending: number;
  dmsSent: number;
  replied: number;
  failed: number;
};

export type PostAutomationLead = {
  id: string;
  automationId: string;
  profileUrl: string;
  fullName: string | null;
  headline: string | null;
  avatarUrl: string | null;
  commentId: string | null;
  commentText: string;
  matchedKeyword: string | null;
  status: PostAutomationLeadStatus;
  connectionStatus: 'unknown' | 'connected' | 'not_connected' | 'pending';
  publicReplySentAt: string | null;
  inviteSentAt: string | null;
  acceptedAt: string | null;
  dmSentAt: string | null;
  lastCheckedAt: string | null;
  nextActionAt: string | null;
  checkCount: number;
  lastError: string | null;
  createdAt: string;
};

export type PostAutomation = {
  id: string;
  workspaceId: string;
  contentPostId: string | null;
  postUrl: string | null;
  postUrn: string | null;
  postLabel: string | null;
  status: PostAutomationStatus;
  keywords: string[];
  dmTemplate: string;
  connectionNote: string | null;
  publicReplyEnabled: boolean;
  publicReplyConnectedText: string;
  publicReplyNotConnectedText: string;
  checkIntervalMinutes: number;
  lastScrapedAt: string | null;
  nextScrapeAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  stats: PostAutomationStats;
  leads?: PostAutomationLead[];
};

export const DEFAULT_REPLY_CONNECTED = 'Just sent it over — check your DM!';
export const DEFAULT_REPLY_NOT_CONNECTED =
  'Sent you a connection request — please accept so I can DM you!';

export const DEFAULT_CHECK_INTERVAL_MINUTES = 120;
export const CHECK_INTERVAL_OPTIONS = [
  { minutes: 120, label: 'Every 2 hours' },
  { minutes: 180, label: 'Every 3 hours' },
  { minutes: 240, label: 'Every 4 hours' },
  { minutes: 300, label: 'Every 5 hours' },
  { minutes: 360, label: 'Every 6 hours' },
] as const;

export function formatCheckInterval(minutes?: number | null): string {
  const m = typeof minutes === 'number' && minutes >= 120 ? minutes : DEFAULT_CHECK_INTERVAL_MINUTES;
  const hrs = Math.round((m / 60) * 10) / 10;
  return `Every ${hrs}h`;
}

export async function listPostAutomations(): Promise<PostAutomation[]> {
  const { data } = await api.get<{ success: boolean; data: PostAutomation[] }>(
    '/api/content/automations',
  );
  return data.data ?? [];
}

export async function getPostAutomation(id: string): Promise<PostAutomation> {
  const { data } = await api.get<{ success: boolean; data: PostAutomation }>(
    `/api/content/automations/${id}`,
  );
  return data.data;
}

export async function getPostAutomationByPostId(
  contentPostId: string,
): Promise<PostAutomation | null> {
  const { data } = await api.get<{ success: boolean; data: PostAutomation | null }>(
    `/api/content/posts/${contentPostId}/automation`,
  );
  return data.data ?? null;
}

export async function createPostAutomation(payload: {
  contentPostId?: string | null;
  postUrl?: string | null;
  postLabel?: string | null;
  keywords: string[];
  dmTemplate: string;
  connectionNote?: string | null;
  publicReplyEnabled?: boolean;
  publicReplyConnectedText?: string | null;
  publicReplyNotConnectedText?: string | null;
  checkIntervalMinutes?: number;
  status?: PostAutomationStatus;
}): Promise<PostAutomation> {
  const { data } = await api.post<{ success: boolean; data: PostAutomation }>(
    '/api/content/automations',
    payload,
  );
  return data.data;
}

export async function updatePostAutomation(
  id: string,
  payload: Partial<{
    postUrl: string | null;
    postLabel: string | null;
    keywords: string[];
    dmTemplate: string;
    connectionNote: string | null;
    publicReplyEnabled: boolean;
    publicReplyConnectedText: string | null;
    publicReplyNotConnectedText: string | null;
    checkIntervalMinutes: number;
    status: PostAutomationStatus;
  }>,
): Promise<PostAutomation> {
  const { data } = await api.patch<{ success: boolean; data: PostAutomation }>(
    `/api/content/automations/${id}`,
    payload,
  );
  return data.data;
}

export async function deletePostAutomation(id: string): Promise<void> {
  await api.delete(`/api/content/automations/${id}`);
}

export async function checkAllPostAutomationsNow(): Promise<{ queued: number }> {
  const { data } = await api.post<{ success: boolean; data: { queued: number } }>(
    '/api/content/automations/check-all',
  );
  void flushLinkedInOutbox(1500);
  return data.data ?? { queued: 0 };
}

export async function checkPostAutomationNow(id: string): Promise<void> {
  await api.post(`/api/content/automations/${id}/check-now`);
  void flushLinkedInOutbox(1500);
}

export async function retryPostAutomationLead(leadId: string): Promise<void> {
  await api.post(`/api/content/automations/leads/${leadId}/retry`);
  void flushLinkedInOutbox(1500);
}

export async function retryPostAutomationPublicReply(leadId: string): Promise<void> {
  await api.post(`/api/content/automations/leads/${leadId}/retry-reply`);
  void flushLinkedInOutbox(1500);
}

export function leadStatusLabel(status: PostAutomationLeadStatus): string {
  switch (status) {
    case 'detected':
      return 'Matched';
    case 'checking':
      return 'Checking';
    case 'public_reply_connected':
      return 'Replying · DM sent';
    case 'public_reply_not_connected':
      return 'Replying · Invite sent';
    case 'invite_sent':
      return 'Invite sent · Checking daily';
    case 'dm_pending':
      return 'Accepted · DM tomorrow';
    case 'dm_sent':
      return 'DM sent';
    case 'skipped':
      return 'Skipped';
    case 'failed':
      return 'Failed';
  }
}

export function leadStatusBadgeClass(status: PostAutomationLeadStatus): string {
  switch (status) {
    case 'dm_sent':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'dm_pending':
    case 'public_reply_connected':
      return 'bg-sky-50 text-sky-700 ring-sky-200';
    case 'invite_sent':
    case 'public_reply_not_connected':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'failed':
      return 'bg-red-50 text-red-700 ring-red-200';
    default:
      return 'bg-slate-50 text-slate-600 ring-slate-200';
  }
}
