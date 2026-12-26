'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowUp,
  IconBrandX,
  IconCalendar,
  IconCheck,
  IconExternalLink,
  IconMessageCircle,
  IconPhoto,
  IconPlus,
  IconQuote,
  IconRefresh,
  IconSend,
  IconStack2,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { toast } from 'sonner';
import type { ContentPostMedia } from '@/lib/content-posts';
import { statusBadgeClass, statusLabel } from '@/lib/content-posts';
import {
  X_MEDIA_HINT,
  X_MEDIA_RULES,
  cancelScheduleXPost,
  countXChars,
  createXPost,
  deleteXPost,
  getXIdentity,
  getXPost,
  retryXFirstReply,
  scheduleXPost,
  updateXPost,
  uploadXMedia,
  xMediaSrc,
  type XFirstReplyTarget,
  type XIdentity,
  type XPost,
  type XThreadItem,
} from '@/lib/x-content';
import { cn } from '@/lib/utils';

type EditorMode = 'post' | 'thread';

function toLocalDatetimeInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}`;
}

function defaultScheduleInput(): string {
  const d = new Date(Date.now() + 60 * 60_000);
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  return toLocalDatetimeInput(d.toISOString());
}

export function XPostEditor({ postId }: { postId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuote = searchParams.get('quote') || '';
  const initialDraft = searchParams.get('draft') || '';

  const [post, setPost] = useState<XPost | null>(null);
  const [identity, setIdentity] = useState<XIdentity | null>(null);
  const [loading, setLoading] = useState(Boolean(postId));
  const [saving, setSaving] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  const [mode, setMode] = useState<EditorMode>('post');
  const [body, setBody] = useState(initialDraft);
  const [media, setMedia] = useState<ContentPostMedia[]>([]);
  const [threadItems, setThreadItems] = useState<XThreadItem[]>([
    { id: crypto.randomUUID(), text: initialDraft, media: [] },
    { id: crypto.randomUUID(), text: '', media: [] },
  ]);
  const [quoteTweetUrl, setQuoteTweetUrl] = useState(initialQuote);
  const [showQuoteField, setShowQuoteField] = useState(Boolean(initialQuote));
  const [firstReplyText, setFirstReplyText] = useState('');
  const [firstReplyTarget, setFirstReplyTarget] = useState<XFirstReplyTarget>('last');
  const [showFirstReply, setShowFirstReply] = useState(false);
  const [scheduleInput, setScheduleInput] = useState(defaultScheduleInput);
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetRef = useRef<'single' | string>('single');

  const locked = post?.status === 'publishing' || post?.status === 'published';
  const isPremium = Boolean(identity?.isPremium);
  const charLimit = isPremium ? X_MEDIA_RULES.premiumMaxChars : X_MEDIA_RULES.standardMaxChars;

  useEffect(() => {
    void getXIdentity()
      .then((id) => {
        setIdentity(id);
      })
      .catch(() => undefined);
  }, [postId]);

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;
    setLoading(true);
    void getXPost(postId)
      .then((row) => {
        if (cancelled) return;
        setPost(row);
        setMode(row.contentType === 'thread' ? 'thread' : 'post');
        setBody(row.body || '');
        setMedia(row.media ?? []);
        if (row.contentType === 'thread' && row.threadItems?.length) {
          setThreadItems(row.threadItems);
        }
        setQuoteTweetUrl(row.quoteTweetUrl || '');
        setShowQuoteField(Boolean(row.quoteTweetUrl));
        setFirstReplyText(row.firstReplyText || '');
        setFirstReplyTarget(row.firstReplyTarget || 'last');
        setShowFirstReply(Boolean(row.firstReplyText));
        if (row.scheduledFor) setScheduleInput(toLocalDatetimeInput(row.scheduledFor));
      })
      .catch(() => {
        toast.error('Could not load X post.');
        router.replace('/dashboard/x-content');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [postId, router]);

  const switchMode = (next: EditorMode) => {
    if (locked || next === mode) return;
    if (next === 'thread') {
      setThreadItems((prev) => {
        const firstText = body.trim() || prev[0]?.text || '';
        const firstMedia = media.length ? media : prev[0]?.media ?? [];
        const rest = prev.slice(1);
        return [
          { id: prev[0]?.id ?? crypto.randomUUID(), text: firstText, media: firstMedia },
          ...(rest.length ? rest : [{ id: crypto.randomUUID(), text: '', media: [] }]),
        ];
      });
    } else {
      const first = threadItems[0];
      if (first) {
        setBody(first.text);
        setMedia(first.media);
      }
    }
    setMode(next);
  };

  const buildPayload = useCallback(
    (status?: 'draft' | 'ready') => ({
      contentType: mode as 'post' | 'thread',
      body: mode === 'thread' ? threadItems[0]?.text ?? '' : body,
      media: mode === 'thread' ? [] : media,
      threadItems: mode === 'thread' ? threadItems : [],
      quoteTweetUrl: showQuoteField && quoteTweetUrl.trim() ? quoteTweetUrl.trim() : null,
      articleMeta: { isLongForm: isPremium },
      firstReplyText: showFirstReply && firstReplyText.trim() ? firstReplyText.trim() : null,
      firstReplyTarget,
      ...(status ? { status } : {}),
    }),
    [
      mode,
      threadItems,
      body,
      media,
      showQuoteField,
      quoteTweetUrl,
      isPremium,
      showFirstReply,
      firstReplyText,
      firstReplyTarget,
    ],
  );

  const persist = async (status?: 'draft' | 'ready'): Promise<XPost | null> => {
    if (locked) return post;
    setSaving(true);
    try {
      const payload = buildPayload(status);
      if (post?.id) {
        const updated = await updateXPost(post.id, payload);
        setPost(updated);
        return updated;
      }
      const created = await createXPost(payload);
      setPost(created);
      router.replace(`/dashboard/x-content/${created.id}`);
      return created;
    } catch (err) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error).message ||
        'Save failed.';
      toast.error(msg);
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    const saved = await persist('draft');
    if (saved) toast.success('Draft saved.');
  };

  const handlePublishOrSchedule = async (when: 'now' | 'scheduled') => {
    setScheduling(true);
    try {
      const saved = await persist();
      if (!saved) return;
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const targetWhen =
        when === 'now' ? 'now' : new Date(scheduleInput).toISOString();
      const scheduled = await scheduleXPost(saved.id, { when: targetWhen, timezone: tz });
      setPost(scheduled);
      setShowSchedulePicker(false);
      toast.success(
        when === 'now'
          ? 'Queued for immediate publish via GrowSeeker extension.'
          : `Scheduled for ${new Date(scheduled.scheduledFor!).toLocaleString()}.`,
      );
      router.push('/dashboard/x-content?tab=posts');
    } catch (err) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error).message ||
        'Could not schedule post.';
      toast.error(msg);
    } finally {
      setScheduling(false);
    }
  };

  const handleCancelSchedule = async () => {
    if (!post?.id) return;
    try {
      const updated = await cancelScheduleXPost(post.id);
      setPost(updated);
      toast.success('Moved back to drafts.');
    } catch {
      toast.error('Could not cancel schedule.');
    }
  };

  const handleRetryFirstReply = async () => {
    if (!post?.id) return;
    try {
      const updated = await retryXFirstReply(post.id);
      setPost(updated);
      toast.success('Auto first reply queued for retry.');
    } catch {
      toast.error('Could not retry auto first reply.');
    }
  };

  const handleDelete = async () => {
    if (!post?.id) return;
    if (!window.confirm('Delete this X post?')) return;
    try {
      await deleteXPost(post.id);
      toast.success('Deleted.');
      router.push('/dashboard/x-content');
    } catch {
      toast.error('Could not delete post.');
    }
  };

  const openFilePicker = (target: 'single' | string) => {
    uploadTargetRef.current = target;
    fileInputRef.current?.click();
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files?.length) return;
    const target = uploadTargetRef.current;
    setUploadingFor(target);
    try {
      const uploaded: ContentPostMedia[] = [];
      for (const file of Array.from(files).slice(0, X_MEDIA_RULES.maxImagesPerTweet)) {
        uploaded.push(await uploadXMedia(file));
      }
      if (target === 'single') {
        setMedia((prev) => [...prev, ...uploaded].slice(0, X_MEDIA_RULES.maxImagesPerTweet));
      } else {
        setThreadItems((prev) =>
          prev.map((item) =>
            item.id === target
              ? {
                  ...item,
                  media: [...item.media, ...uploaded].slice(0, X_MEDIA_RULES.maxImagesPerTweet),
                }
              : item,
          ),
        );
      }
    } catch (err) {
      toast.error((err as Error).message || 'Upload failed.');
    } finally {
      setUploadingFor(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const previewTweets = useMemo(() => {
    if (mode === 'thread') return threadItems;
    return [{ id: 'root', text: body, media }];
  }, [mode, threadItems, body, media]);

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading X composer…</div>;
  }

  return (
    <div className="flex h-full min-h-[calc(100vh-56px)] flex-col bg-slate-50">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={X_MEDIA_RULES.acceptAttr}
        className="hidden"
        onChange={(e) => void handleFilesSelected(e.target.files)}
      />

      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/x-content"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <IconArrowLeft size={14} /> Back
          </Link>
          <div className="flex items-center gap-2">
            <IconBrandX size={18} className="text-slate-900" />
            <span className="text-sm font-semibold text-slate-900">
              {mode === 'thread' ? 'X Thread Composer' : 'X Post Composer'}
            </span>
          </div>
          {post?.status ? (
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
                statusBadgeClass(post.status),
              )}
            >
              {statusLabel(post.status)}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {post?.xTweetUrl ? (
            <a
              href={post.xTweetUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              View on X <IconExternalLink size={13} />
            </a>
          ) : null}
          {post?.status === 'scheduled' || post?.status === 'failed' ? (
            <button
              type="button"
              onClick={() => void handleCancelSchedule()}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel schedule
            </button>
          ) : null}
          {!locked ? (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveDraft()}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save draft'}
              </button>
              <button
                type="button"
                disabled={scheduling || saving}
                onClick={() => setShowSchedulePicker((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <IconCalendar size={14} /> Schedule
              </button>
              <button
                type="button"
                disabled={scheduling || saving}
                onClick={() => void handlePublishOrSchedule('now')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <IconSend size={14} /> {scheduling ? 'Queueing…' : 'Publish now'}
              </button>
            </>
          ) : null}
          {post?.id && post.status !== 'publishing' ? (
            <button
              type="button"
              onClick={() => void handleDelete()}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              title="Delete"
            >
              <IconTrash size={15} />
            </button>
          ) : null}
        </div>
      </div>

      {showSchedulePicker && !locked ? (
        <div className="flex flex-wrap items-center justify-end gap-3 border-b border-slate-200 bg-amber-50/70 px-5 py-2.5">
          <span className="text-xs font-medium text-slate-700">Schedule for:</span>
          <input
            type="datetime-local"
            value={scheduleInput}
            onChange={(e) => setScheduleInput(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
          />
          <button
            type="button"
            disabled={scheduling || !scheduleInput}
            onClick={() => void handlePublishOrSchedule('scheduled')}
            className="inline-flex items-center gap-1 rounded-lg bg-brand-main px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            <IconCheck size={14} /> Confirm schedule
          </button>
        </div>
      ) : null}

      {post?.lastError ? (
        <div className="border-b border-red-200 bg-red-50 px-5 py-2 text-xs text-red-700">
          <strong>Publish error:</strong> {post.lastError}
        </div>
      ) : null}

      {/* Main split workspace */}
      <div className="grid flex-1 gap-6 p-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Left: Composer */}
        <div className="space-y-4">
          {/* Format switcher & toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={locked}
                onClick={() => switchMode('post')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  mode === 'post'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100',
                )}
              >
                <IconBrandX size={14} /> Single Post
              </button>
              <button
                type="button"
                disabled={locked}
                onClick={() => switchMode('thread')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  mode === 'thread'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100',
                )}
              >
                <IconStack2 size={14} /> Thread ({threadItems.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                disabled={locked}
                onClick={() => setShowQuoteField((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-medium',
                  showQuoteField
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50',
                )}
              >
                <IconQuote size={13} /> Quote Tweet
              </button>
              <span
                title={
                  isPremium
                    ? 'Detected X Premium account via GrowSeeker extension — 25,000 character limit active.'
                    : 'Standard X account detected — 280 character limit active. Connect an X Premium account to unlock 25,000 chars and X Articles.'
                }
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium',
                  isPremium
                    ? 'border-sky-200 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600',
                )}
              >
                {isPremium ? 'X Premium · 25,000 chars' : 'Standard X · 280 chars'}
              </span>
            </div>
          </div>

          {/* Optional Quote Tweet URL */}
          {showQuoteField ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-amber-900">
                  Quote Tweet URL (attached to {mode === 'thread' ? 'Tweet #1' : 'post'})
                </label>
                {!locked ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteTweetUrl('');
                      setShowQuoteField(false);
                    }}
                    className="text-xs text-slate-400 hover:text-slate-700"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <input
                disabled={locked}
                value={quoteTweetUrl}
                onChange={(e) => setQuoteTweetUrl(e.target.value)}
                placeholder="https://x.com/username/status/1234567890"
                className="mt-2 w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-amber-400 focus:outline-none"
              />
            </div>
          ) : null}

          {/* Single Post OR Thread Builder */}
          {mode === 'post' ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <textarea
                disabled={locked}
                rows={7}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="What's happening? Write your X post…"
                className="w-full resize-y border-0 bg-transparent text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />

              {media.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {media.map((m) => (
                    <div key={m.id} className="relative overflow-hidden rounded-lg border border-slate-200">
                      {m.kind === 'video' ? (
                        <video src={xMediaSrc(m)} controls className="h-36 w-full object-cover" />
                      ) : (
                        <img src={xMediaSrc(m)} alt={m.name} className="h-36 w-full object-cover" />
                      )}
                      {!locked ? (
                        <button
                          type="button"
                          onClick={() => setMedia((prev) => prev.filter((x) => x.id !== m.id))}
                          className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-black"
                        >
                          <IconX size={12} />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={locked || uploadingFor === 'single'}
                    onClick={() => openFilePicker('single')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <IconPhoto size={14} /> {uploadingFor === 'single' ? 'Uploading…' : 'Attach media'}
                  </button>
                  <span className="text-[11px] text-slate-400">{X_MEDIA_HINT}</span>
                </div>
                <span
                  className={cn(
                    'text-xs font-semibold tabular-nums',
                    countXChars(body) > charLimit ? 'text-red-600' : 'text-slate-500',
                  )}
                >
                  {countXChars(body)} / {charLimit.toLocaleString()}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {threadItems.map((item, idx) => {
                const chars = countXChars(item.text);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Tweet {idx + 1} / {threadItems.length}
                      </span>
                      {!locked ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              setThreadItems((prev) => {
                                const next = [...prev];
                                [next[idx - 1], next[idx]] = [next[idx]!, next[idx - 1]!];
                                return next;
                              })
                            }
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                            title="Move up"
                          >
                            <IconArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === threadItems.length - 1}
                            onClick={() =>
                              setThreadItems((prev) => {
                                const next = [...prev];
                                [next[idx], next[idx + 1]] = [next[idx + 1]!, next[idx]!];
                                return next;
                              })
                            }
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                            title="Move down"
                          >
                            <IconArrowDown size={13} />
                          </button>
                          {threadItems.length > 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setThreadItems((prev) => prev.filter((t) => t.id !== item.id))
                              }
                              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title="Remove tweet"
                            >
                              <IconTrash size={13} />
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    <textarea
                      disabled={locked}
                      rows={4}
                      value={item.text}
                      onChange={(e) =>
                        setThreadItems((prev) =>
                          prev.map((t) => (t.id === item.id ? { ...t, text: e.target.value } : t)),
                        )
                      }
                      placeholder={
                        idx === 0 ? 'Hook tweet to start the thread…' : `Follow-up tweet #${idx + 1}…`
                      }
                      className="w-full resize-y border-0 bg-transparent text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />

                    {item.media.length > 0 ? (
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {item.media.map((m) => (
                          <div
                            key={m.id}
                            className="relative overflow-hidden rounded-lg border border-slate-200"
                          >
                            {m.kind === 'video' ? (
                              <video src={xMediaSrc(m)} controls className="h-28 w-full object-cover" />
                            ) : (
                              <img src={xMediaSrc(m)} alt={m.name} className="h-28 w-full object-cover" />
                            )}
                            {!locked ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setThreadItems((prev) =>
                                    prev.map((t) =>
                                      t.id === item.id
                                        ? { ...t, media: t.media.filter((x) => x.id !== m.id) }
                                        : t,
                                    ),
                                  )
                                }
                                className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white"
                              >
                                <IconX size={12} />
                              </button>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5">
                      <button
                        type="button"
                        disabled={locked || uploadingFor === item.id}
                        onClick={() => openFilePicker(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <IconPhoto size={13} /> {uploadingFor === item.id ? 'Uploading…' : 'Media'}
                      </button>
                      <span
                        className={cn(
                          'text-xs font-semibold tabular-nums',
                          chars > charLimit ? 'text-red-600' : 'text-slate-500',
                        )}
                      >
                        {chars} / {charLimit.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}

              {!locked && threadItems.length < X_MEDIA_RULES.maxThreadItems ? (
                <button
                  type="button"
                  onClick={() =>
                    setThreadItems((prev) => [
                      ...prev,
                      { id: crypto.randomUUID(), text: '', media: [] },
                    ])
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white py-2.5 text-xs font-semibold text-slate-600 hover:border-slate-400 hover:text-slate-900"
                >
                  <IconPlus size={14} /> Add tweet to thread
                </button>
              ) : null}
            </div>
          )}

          {/* Auto First Reply (Self-Comment) */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconMessageCircle size={16} className="text-indigo-600" />
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Auto First Reply (Self-Comment)
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Automatically posted ~1 minute after publish — great for links or CTAs without hurting reach.
                  </div>
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  disabled={locked}
                  checked={showFirstReply}
                  onChange={(e) => setShowFirstReply(e.target.checked)}
                />
                Enable
              </label>
            </div>

            {showFirstReply ? (
              <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
                {mode === 'thread' ? (
                  <div className="flex items-center gap-3 text-xs text-slate-600">
                    <span className="font-medium">Reply to:</span>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="radio"
                        disabled={locked}
                        checked={firstReplyTarget === 'last'}
                        onChange={() => setFirstReplyTarget('last')}
                      />
                      Last tweet in thread
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="radio"
                        disabled={locked}
                        checked={firstReplyTarget === 'root'}
                        onChange={() => setFirstReplyTarget('root')}
                      />
                      First (root) tweet
                    </label>
                  </div>
                ) : null}

                <textarea
                  disabled={locked}
                  rows={3}
                  value={firstReplyText}
                  onChange={(e) => setFirstReplyText(e.target.value)}
                  placeholder="Drop your link, newsletter signup, or CTA here…"
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-800 focus:border-brand-main focus:outline-none"
                />

                {post?.firstReplyStatus ? (
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span>
                      Status: <strong className="capitalize">{post.firstReplyStatus}</strong>
                      {post.firstReplyError ? ` — ${post.firstReplyError}` : ''}
                    </span>
                    {post.firstReplyStatus === 'failed' ? (
                      <button
                        type="button"
                        onClick={() => void handleRetryFirstReply()}
                        className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        <IconRefresh size={12} /> Retry
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* Right: Live X Preview */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Live X Preview
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            {previewTweets.map((t, idx) => (
              <div key={t.id} className="relative flex gap-3 pb-4 last:pb-0">
                <div className="flex flex-col items-center">
                  {identity?.avatarUrl ? (
                    <img
                      src={identity.avatarUrl}
                      alt={identity.handle || 'X'}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      {(identity?.handle || 'X').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  {idx < previewTweets.length - 1 || (showFirstReply && firstReplyText.trim()) ? (
                    <div className="mt-1 w-0.5 flex-1 bg-slate-200" />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-sm">
                    <span className="truncate font-bold text-slate-900">
                      {identity?.displayName || 'Your X Account'}
                    </span>
                    <span className="truncate text-xs text-slate-500">
                      @{identity?.handle || 'handle'}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                    {t.text.trim() || (
                      <span className="text-slate-400">Your tweet text will appear here…</span>
                    )}
                  </p>

                  {idx === 0 && showQuoteField && quoteTweetUrl.trim() ? (
                    <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-600">
                      <div className="font-semibold text-slate-700">Quoted Post</div>
                      <div className="truncate text-slate-500">{quoteTweetUrl}</div>
                    </div>
                  ) : null}

                  {t.media.length > 0 ? (
                    <div
                      className={cn(
                        'mt-2 grid gap-1 overflow-hidden rounded-xl border border-slate-200',
                        t.media.length === 1 ? 'grid-cols-1' : 'grid-cols-2',
                      )}
                    >
                      {t.media.map((m) =>
                        m.kind === 'video' ? (
                          <video key={m.id} src={xMediaSrc(m)} className="max-h-56 w-full object-cover" />
                        ) : (
                          <img
                            key={m.id}
                            src={xMediaSrc(m)}
                            alt={m.name}
                            className="max-h-56 w-full object-cover"
                          />
                        ),
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {showFirstReply && firstReplyText.trim() ? (
              <div className="flex gap-3 border-t border-dashed border-slate-200 pt-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                  +1m
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-indigo-700">
                    Auto First Reply (1 min after publish)
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap text-xs text-slate-700">
                    {firstReplyText}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
          <p className="text-[11px] text-slate-500">
            Published via GrowSeeker Chrome Extension (Priority 1: X Internal GraphQL API → Priority 2: DOM fallback on your pinned X tab).
          </p>
        </div>
      </div>
    </div>
  );
}
