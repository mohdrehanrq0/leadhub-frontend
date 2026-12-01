import api from '@/lib/api';
import { flushXOutbox } from '@/lib/flush-x-outbox';
import type { ContentPostMedia, ContentPostStatus } from '@/lib/content-posts';
import { stripInlineDataUrls, uploadMediaWithPresign } from '@/lib/media-upload';

export type XContentType = 'post' | 'thread' | 'article';
export type XFirstReplyTarget = 'root' | 'last';
export type XFirstReplyStatus = 'pending' | 'posting' | 'posted' | 'failed';
export type XContentTab = 'drafts' | 'calendar' | 'posts' | 'saved';

export type XThreadItem = {
  id: string;
  text: string;
  media: ContentPostMedia[];
};

export type XArticleMeta = {
  coverCaption?: string | null;
  isLongForm?: boolean | null;
};

export type XPost = {
  id: string;
  workspaceId: string;
  contentType: XContentType;
  title: string | null;
  body: string;
  threadItems: XThreadItem[];
  quoteTweetUrl: string | null;
  articleMeta?: XArticleMeta | null;
  status: ContentPostStatus;
  scheduledFor: string | null;
  timezone: string;
  publishedAt: string | null;
  xTweetId: string | null;
  xTweetUrl: string | null;
  xThreadTweetIds: string[];
  firstReplyText: string | null;
  firstReplyTarget: XFirstReplyTarget;
  firstReplyStatus: XFirstReplyStatus | null;
  firstReplyDueAt: string | null;
  firstReplyPostedAt: string | null;
  firstReplyTweetId: string | null;
  firstReplyError: string | null;
  lastError: string | null;
  tags: string[];
  media: ContentPostMedia[];
  createdAt: string;
  updatedAt: string;
};

export type XIdentity = {
  userId: string | null;
  handle: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  isPremium: boolean;
  syncedAt: string | null;
};

export type XSavedTweet = {
  id: string;
  workspaceId: string;
  tweetId: string;
  tweetUrl: string;
  authorHandle: string;
  authorName: string | null;
  authorAvatarUrl: string | null;
  text: string;
  mediaUrls: string[];
  metrics: {
    likes?: number;
    retweets?: number;
    replies?: number;
    views?: number;
  };
  tweetedAt: string | null;
  notes: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export const X_MEDIA_RULES = {
  maxImagesPerTweet: 4,
  maxGifPerTweet: 1,
  maxVideoPerTweet: 1,
  maxImageBytes: 5 * 1024 * 1024,
  maxGifBytes: 15 * 1024 * 1024,
  maxVideoBytes: 50 * 1024 * 1024,
  standardMaxChars: 280,
  premiumMaxChars: 25_000,
  maxThreadItems: 25,
  maxArticleTitleChars: 200,
  maxArticleBodyChars: 100_000,
  acceptAttr: 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm',
  imageAcceptAttr: 'image/jpeg,image/png,image/webp',
} as const;

export const X_MEDIA_HINT =
  'JPEG/PNG/WebP ≤5 MB (up to 4) · GIF ≤15 MB (1 alone) · MP4/MOV/WebM ≤50 MB (1 alone)';

export function countXChars(text: string): number {
  if (!text) return 0;
  const normalized = text.replace(/https?:\/\/\S+/gi, 'x'.repeat(23));
  return Array.from(normalized).length;
}

export function xMediaSrc(item: ContentPostMedia): string {
  return item.dataUrl || item.url || '';
}

export function detectXMediaKind(file: File): 'image' | 'gif' | 'video' | null {
  const mime = (file.type || '').toLowerCase();
  if (mime === 'image/gif' || file.name.toLowerCase().endsWith('.gif')) return 'gif';
  if (mime.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(file.name)) return 'video';
  if (mime.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name)) return 'image';
  return null;
}

export async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export async function uploadXMedia(file: File): Promise<ContentPostMedia> {
  const kind = detectXMediaKind(file);
  if (!kind) {
    throw new Error(`Unsupported file "${file.name}". ${X_MEDIA_HINT}`);
  }
  const maxBytes =
    kind === 'video'
      ? X_MEDIA_RULES.maxVideoBytes
      : kind === 'gif'
        ? X_MEDIA_RULES.maxGifBytes
        : X_MEDIA_RULES.maxImageBytes;
  return uploadMediaWithPresign({
    file,
    kind,
    presignEndpoint: '/api/x-content/media/presign',
    fallbackUploadEndpoint: '/api/x-content/media/upload',
    maxBytes,
    allowWebp: true,
    rulesHint: X_MEDIA_HINT,
  });
}

export async function listXPosts(params: {
  tab?: 'drafts' | 'posts' | 'calendar' | 'unplanned';
  contentType?: XContentType | 'posts_and_threads' | 'all';
  status?: string;
  q?: string;
  limit?: number;
}): Promise<XPost[]> {
  const res = await api.get<{ success: boolean; data: XPost[] }>('/api/x-content/posts', {
    params,
  });
  return res.data.data ?? [];
}

export async function getXPost(id: string): Promise<XPost> {
  const res = await api.get<{ success: boolean; data: XPost }>(`/api/x-content/posts/${id}`);
  return res.data.data;
}

function cleanXPostPayload<
  T extends { media?: ContentPostMedia[]; threadItems?: XThreadItem[] },
>(payload: T): T {
  return {
    ...payload,
    ...(payload.media ? { media: stripInlineDataUrls(payload.media) } : {}),
    ...(payload.threadItems
      ? {
          threadItems: payload.threadItems.map((item) => ({
            ...item,
            media: stripInlineDataUrls(item.media),
          })),
        }
      : {}),
  };
}

export async function createXPost(payload: {
  contentType?: XContentType;
  body?: string;
  threadItems?: XThreadItem[];
  quoteTweetUrl?: string | null;
  title?: string | null;
  articleMeta?: XArticleMeta | null;
  firstReplyText?: string | null;
  firstReplyTarget?: XFirstReplyTarget;
  tags?: string[];
  status?: 'draft' | 'ready';
  media?: ContentPostMedia[];
}): Promise<XPost> {
  const res = await api.post<{ success: boolean; data: XPost }>(
    '/api/x-content/posts',
    cleanXPostPayload(payload),
  );
  return res.data.data;
}

export async function updateXPost(
  id: string,
  payload: Partial<{
    contentType: XContentType;
    body: string;
    threadItems: XThreadItem[];
    quoteTweetUrl: string | null;
    title: string | null;
    articleMeta: XArticleMeta | null;
    firstReplyText: string | null;
    firstReplyTarget: XFirstReplyTarget;
    tags: string[];
    status: 'draft' | 'ready';
    media: ContentPostMedia[];
  }>,
): Promise<XPost> {
  const res = await api.patch<{ success: boolean; data: XPost }>(
    `/api/x-content/posts/${id}`,
    cleanXPostPayload(payload),
  );
  return res.data.data;
}

export async function scheduleXPost(
  id: string,
  payload: { when: 'now' | string; timezone?: string },
): Promise<XPost> {
  const res = await api.post<{ success: boolean; data: XPost }>(
    `/api/x-content/posts/${id}/schedule`,
    payload,
  );
  if (payload.when === 'now') {
    void flushXOutbox();
  }
  return res.data.data;
}

export async function cancelScheduleXPost(id: string): Promise<XPost> {
  const res = await api.post<{ success: boolean; data: XPost }>(
    `/api/x-content/posts/${id}/cancel-schedule`,
  );
  return res.data.data;
}

export async function retryXFirstReply(id: string): Promise<XPost> {
  const res = await api.post<{ success: boolean; data: XPost }>(
    `/api/x-content/posts/${id}/retry-first-reply`,
  );
  void flushXOutbox();
  return res.data.data;
}

export async function deleteXPost(id: string): Promise<void> {
  await api.delete(`/api/x-content/posts/${id}`);
}

export async function getXIdentity(): Promise<XIdentity> {
  const res = await api.get<{ success: boolean; data: XIdentity }>('/api/x-content/x-identity');
  return res.data.data;
}

export async function listXSavedTweets(q?: string): Promise<XSavedTweet[]> {
  const res = await api.get<{ success: boolean; data: XSavedTweet[] }>(
    '/api/x-content/saved-tweets',
    { params: q ? { q } : undefined },
  );
  return res.data.data ?? [];
}

export async function deleteXSavedTweet(id: string): Promise<void> {
  await api.delete(`/api/x-content/saved-tweets/${id}`);
}
