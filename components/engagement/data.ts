import { isAxiosError } from 'axios';
export const base = '/api/engagement';
export const inbox = '/dashboard/engagement';
export const config = '/dashboard/settings/engagement';
export type Platform = 'linkedin' | 'x';
export type Mode = 'off' | 'review' | 'auto';
export const modes = { off: 'Off', review: 'Approval', auto: 'Auto-publish' };
export type Prefs = {
  mode: Mode;
  autoPublish: boolean;
  paused: boolean;
  notify: boolean;
  x: boolean;
  linkedin: boolean;
  language: string;
  tone: string;
  length: 'brief' | 'balanced';
  emoji: boolean;
  questions: boolean;
  promotion: boolean;
  links: boolean;
  daily: number;
  xDaily: number;
  syncMinutes: number;
  cadence?: Cadence;
  days: number;
  autoLimit: number;
  instructions: string;
  overrides: Record<string, Mode>;
};
export type Cadence = 'balanced' | 'fast' | 'light';
export type Retry = { n: number; max: number; stopped: boolean; error: string; at?: number };
export type Schedule = {
  bands: { label: string; until: number | null }[];
  cadences: Record<Cadence, number[]>;
  milestones: number[];
  perHour: number;
};
export type PlatformTracking = {
  platform: Platform;
  state: 'paused' | 'running' | 'signed_out' | 'rate_limited' | 'blocked' | 'fallback' | 'retrying' | 'ok' | 'pending';
  last?: number;
  next?: number;
  covered: number;
  total: number;
  queued: number;
  error?: string;
  retry?: Retry;
  availableAt?: number;
};
export type Tracking = { enabled: boolean; platforms: PlatformTracking[]; schedule: Schedule | null };
export type Sweep = { platform: Platform; status: string; covered: number; total: number; queued: number; error?: string };
export type Post = {
  tracking?: 'tracked' | 'queued' | 'fallback' | 'retrying' | 'stopped' | 'held' | 'pending';
  nextCheck?: number;
  reason?: string;
  boosted?: boolean;
  retry?: Retry;
  id: string;
  platform: Platform;
  body: string;
  url: string;
  key?: string;
  /** When this post was last scanned. */
  checked?: string | null;
  /** Comments and replies together, as LinkedIn counts them. */
  total?: number;
  metrics?: Record<string,number>;
  deferredUntil?:number;
  published_at?: string;
};
export type Entry = {
  id: string;
  revision: number;
  post_id: string;
  platform: Platform;
  author: string;
  headline?: string;
  profile?: string;
  actor?: string;
  remote_id: string;
  body: string;
  received: string;
  status: string;
  analysis?: { intent: string; fit: string; reason: string; skipped?: boolean };
  draft?: string;
  reply?: string;
  error?: string;
  automatic: boolean;
  retry?: Retry;
  lead_id?: string;
  continued: boolean;
  /** Opened in the inbox. Unviewed comments stay above these. */
  viewed?: boolean;
  /** Replies under this comment on its last scan. */
  thread?: { count: number; replies: { author: string; profile?: string; body: string; mine: boolean }[] };
};
export const replyLabel = (n: number) => (n ? n + (n === 1 ? ' reply' : ' replies') : 'No replies');
export type State = {
  settings: Prefs;
  /** The backend's ENGAGEMENT_X flag. */
  xEnabled?: boolean;
  tracking?: Tracking;
  connections: Partial<Record<Platform, string>>;
  error?: string;
  extensionSeen?: string;
  lastSync?: string;
  /** The next reply waits until this time. */
  nextReply?: string | null;
  /** Server time of this response. */
  now: string;
  usage: { generations: number; tokens: number; automatic: number; x_generations?: number };
  stats: Record<string, number>;
  posts: Post[];
  comments: Entry[];
};
export function message(e: unknown) {
  return (isAxiosError(e) && e.response?.data?.message) || 'Could not update engagement. Try again.';
}
export const labels: Record<string, string> = {
  new: 'New',
  generating: 'Writing draft',
  draft: 'Needs approval',
  queued: 'Queued',
  sending: 'Posting',
  sent: 'Replied',
  answered: 'Replied',
  ignored: 'Ignored',
  failed: 'Failed',
  retry: 'Retry',
  unknown: 'Check thread',
};
export const every = (minutes: number) =>
  minutes % 60 ? minutes + ' minutes' : minutes === 60 ? 'hour' : minutes / 60 + ' hours';
/** Same rule as the backend: enough to find the exact comment. */
export const reachable = (c: Entry) =>
  c.platform === 'x'
    ? /^\d{8,24}$/.test(c.remote_id)
    : /^https:\/\/(?:www\.)?linkedin\.com\/in\/[\w.%-]+\/?$/i.test(c.profile || '');
export const field =
  'w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-blue-600';
/** Same rule as the backend: X replies always wait for approval. */
export const postMode = (p: Prefs, post: Post): Mode => {
  const mode = p.mode === 'off' ? 'off' : (p.overrides[post.id] ?? p.mode);
  return post.platform === 'x' && mode === 'auto' ? 'review' : mode;
};
export const platform = (p: Platform) => (p === 'x' ? 'X' : 'LinkedIn');
