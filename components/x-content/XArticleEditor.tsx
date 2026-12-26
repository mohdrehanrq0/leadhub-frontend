'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { WritingBar } from '@/components/content/WritingBar';
import { useRouter } from 'next/navigation';
import {
  IconArrowLeft,
  IconBrandX,
  IconCalendar,
  IconCheck,
  IconExternalLink,
  IconPhoto,
  IconSend,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { toast } from 'sonner';
import type { ContentPostMedia } from '@/lib/content-posts';
import { statusBadgeClass, statusLabel } from '@/lib/content-posts';
import {
  X_MEDIA_RULES,
  cancelScheduleXPost,
  createXPost,
  deleteXPost,
  getXIdentity,
  getXPost,
  scheduleXPost,
  updateXPost,
  uploadXMedia,
  xMediaSrc,
  type XIdentity,
  type XPost,
} from '@/lib/x-content';
import { cn } from '@/lib/utils';

function toLocalDatetimeInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}`;
}

export function XArticleEditor({ articleId }: { articleId?: string }) {
  const router = useRouter();
  const [article, setArticle] = useState<XPost | null>(null);
  const [identity, setIdentity] = useState<XIdentity | null>(null);
  const [identityLoaded, setIdentityLoaded] = useState(false);
  const [loading, setLoading] = useState(Boolean(articleId));
  const [saving, setSaving] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void getXIdentity()
      .then((id) => {
        if (!cancelled) setIdentity(id);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setIdentityLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [title, setTitle] = useState('');
  const [focused, setFocused] = useState(false);
  const [bodyHtml, setBodyHtml] = useState('');
  const [cover, setCover] = useState<ContentPostMedia | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [scheduleInput, setScheduleInput] = useState(() => {
    const d = new Date(Date.now() + 60 * 60_000);
    d.setMinutes(0, 0, 0);
    return toLocalDatetimeInput(d.toISOString());
  });

  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const hydratedRef = useRef(false);

  const locked = article?.status === 'publishing' || article?.status === 'published';

  useEffect(() => {
    if (!articleId) return;
    let cancelled = false;
    setLoading(true);
    void getXPost(articleId)
      .then((row) => {
        if (cancelled) return;
        setArticle(row);
        setTitle(row.title === 'Untitled X article' ? '' : row.title || '');
        setBodyHtml(row.body || '');
        setCover(row.media?.[0] ?? null);
        if (row.scheduledFor) setScheduleInput(toLocalDatetimeInput(row.scheduledFor));
        hydratedRef.current = false;
      })
      .catch(() => {
        toast.error('Could not load X article.');
        router.replace('/dashboard/x-content/articles');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [articleId, router]);

  useEffect(() => {
    if (identityLoaded && !loading && editorRef.current && !hydratedRef.current) {
      editorRef.current.innerHTML = bodyHtml;
      hydratedRef.current = true;
    }
  }, [identityLoaded, loading, bodyHtml]);

  const execFormat = (cmd: string, value?: string) => {
    if (locked) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    setBodyHtml(editorRef.current?.innerHTML || '');
  };

  const persist = async (status?: 'draft' | 'ready'): Promise<XPost | null> => {
    if (locked) return article;
    setSaving(true);
    try {
      const html = editorRef.current?.innerHTML ?? bodyHtml;
      const payload = {
        contentType: 'article' as const,
        title: title.trim() || 'Untitled X article',
        body: html,
        media: cover ? [cover] : [],
        ...(status ? { status } : {}),
      };
      if (article?.id) {
        const updated = await updateXPost(article.id, payload);
        setArticle(updated);
        return updated;
      }
      const created = await createXPost(payload);
      setArticle(created);
      router.replace(`/dashboard/x-content/articles/${created.id}`);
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

  const handleSchedule = async (when: 'now' | 'scheduled') => {
    setScheduling(true);
    try {
      const saved = await persist();
      if (!saved) return;
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const target = when === 'now' ? 'now' : new Date(scheduleInput).toISOString();
      const updated = await scheduleXPost(saved.id, { when: target, timezone: tz });
      setArticle(updated);
      toast.success(
        when === 'now'
          ? 'X Article queued for immediate publish.'
          : `Scheduled for ${new Date(updated.scheduledFor!).toLocaleString()}.`,
      );
      router.push('/dashboard/x-content/articles?tab=posts');
    } catch (err) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error).message ||
        'Could not schedule article.';
      toast.error(msg);
    } finally {
      setScheduling(false);
    }
  };

  const handleCoverUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const item = await uploadXMedia(file);
      if (item.kind !== 'image') {
        throw new Error('X Article cover must be an image (JPEG, PNG, or WebP).');
      }
      setCover(item);
    } catch (err) {
      toast.error((err as Error).message || 'Cover upload failed.');
    } finally {
      setUploadingCover(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  if (loading || !identityLoaded) {
    return <div className="p-8 text-sm text-slate-500">Loading X article…</div>;
  }

  if (!identity?.isPremium && article?.status !== 'published') {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-6 text-sm text-amber-950">
          <p className="text-base font-semibold">X Premium required for X Articles</p>
          <p className="mt-1.5 text-xs leading-relaxed text-amber-800">
            {identity?.handle
              ? `Your connected X account @${identity.handle} is on the standard X tier.`
              : 'No X Premium account is currently detected.'}{' '}
            X Articles and the 25,000-character long-form limit are only unlocked for X Premium accounts.
            Sign in to an X Premium account on x.com with the GrowSeeker extension to use X Articles.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <Link
              href="/dashboard/x-content"
              className="inline-flex items-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Back to X Posts &amp; Threads
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-writing-focus={focused}
      className={cn('mx-auto space-y-4', focused ? 'max-w-3xl' : 'max-w-4xl')}
    >
      <WritingBar
        focused={focused}
        onFocusChange={setFocused}
        locked={locked}
        saving={saving}
        body={bodyHtml}
        save={() =>
          void persist('draft').then((saved) => {
            if (saved) toast.success('Article draft saved.');
          })
        }
      />
      <input
        ref={fileRef}
        type="file"
        accept={X_MEDIA_RULES.imageAcceptAttr}
        className="hidden"
        onChange={(e) => void handleCoverUpload(e.target.files)}
      />

      <div
        className={
          focused
            ? 'hidden'
            : 'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3'
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/x-content/articles"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <IconArrowLeft size={14} /> Articles
          </Link>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <IconBrandX size={16} /> X Article
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
            X Premium
          </span>
          {article?.status ? (
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
                statusBadgeClass(article.status),
              )}
            >
              {statusLabel(article.status)}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {article?.xTweetUrl ? (
            <a
              href={article.xTweetUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              View on X <IconExternalLink size={13} />
            </a>
          ) : null}
          {article?.status === 'scheduled' || article?.status === 'failed' ? (
            <button
              type="button"
              onClick={async () => {
                const updated = await cancelScheduleXPost(article.id);
                setArticle(updated);
                toast.success('Moved back to drafts.');
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              Cancel schedule
            </button>
          ) : null}
          {!locked ? (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  const s = await persist('draft');
                  if (s) toast.success('Article draft saved.');
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {saving ? 'Saving…' : 'Save draft'}
              </button>
              <button
                type="button"
                onClick={() => setShowSchedulePicker((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <IconCalendar size={14} /> Schedule
              </button>
              <button
                type="button"
                disabled={scheduling || saving}
                onClick={() => void handleSchedule('now')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <IconSend size={14} /> Publish now
              </button>
            </>
          ) : null}
          {article?.id && article.status !== 'publishing' ? (
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm('Delete this X article?')) return;
                await deleteXPost(article.id);
                router.push('/dashboard/x-content/articles');
              }}
              aria-label="Delete article"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <IconTrash size={15} />
            </button>
          ) : null}
        </div>
      </div>

      {showSchedulePicker && !focused && !locked ? (
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5">
          <span className="text-xs font-medium text-slate-700">Schedule for:</span>
          <input
            type="datetime-local"
            value={scheduleInput}
            onChange={(e) => setScheduleInput(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
          />
          <button
            type="button"
            onClick={() => void handleSchedule('scheduled')}
            className="inline-flex items-center gap-1 rounded-lg bg-brand-main px-3 py-1.5 text-xs font-semibold text-white"
          >
            <IconCheck size={14} /> Confirm
          </button>
        </div>
      ) : null}

      {article?.lastError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          <strong>Publish error:</strong> {article.lastError}
        </div>
      ) : null}

      <div
        className={cn(
          'space-y-6 rounded-2xl bg-white p-4 sm:p-8',
          !focused && 'border border-slate-200 shadow-sm',
        )}
      >
        {/* Cover Image */}
        <div hidden={focused}>
          {cover ? (
            <div className="relative overflow-hidden rounded-xl border border-slate-200">
              <img src={xMediaSrc(cover)} alt={cover.name} className="max-h-72 w-full object-cover" />
              {!locked ? (
                <button
                  type="button"
                  onClick={() => setCover(null)}
                  className="absolute right-2.5 top-2.5 rounded-full bg-black/75 p-1.5 text-white"
                >
                  <IconX size={14} />
                </button>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              disabled={locked || uploadingCover}
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-8 text-xs font-medium text-slate-500 hover:border-slate-400 hover:text-slate-700"
            >
              <IconPhoto size={18} />
              {uploadingCover ? 'Uploading cover…' : 'Add cover image (5:2 / 16:9 recommended)'}
            </button>
          )}
        </div>

        {/* Title */}
        <input
          disabled={locked}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={X_MEDIA_RULES.maxArticleTitleChars}
          aria-label="Article title"
          placeholder="Article title"
          className="w-full border-0 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl placeholder:text-slate-300 focus:outline-none"
        />

        {/* Formatting toolbar */}
        {!locked ? (
          <div className="flex flex-wrap items-center gap-1 border-y border-slate-200 py-2 text-xs">
            {[
              { label: 'H2', cmd: 'formatBlock', val: 'h2' },
              { label: 'H3', cmd: 'formatBlock', val: 'h3' },
              { label: 'Bold', cmd: 'bold' },
              { label: 'Italic', cmd: 'italic' },
              { label: 'Quote', cmd: 'formatBlock', val: 'blockquote' },
              { label: 'Bullets', cmd: 'insertUnorderedList' },
              { label: 'Numbers', cmd: 'insertOrderedList' },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat(b.cmd, b.val)}
                className="rounded px-2.5 py-1 font-medium text-slate-600 hover:bg-slate-100"
              >
                {b.label}
              </button>
            ))}
          </div>
        ) : null}

        {/* Rich HTML Editor */}
        <div
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          aria-label="Article body"
          aria-readonly={locked}
          contentEditable={!locked}
          suppressContentEditableWarning
          onInput={(e) => setBodyHtml(e.currentTarget.innerHTML)}
          className="min-h-[52vh] text-[17px] leading-8 text-slate-800 outline-none [overflow-wrap:anywhere] [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:text-xl [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-blue-300 [&_blockquote]:pl-4 empty:before:pointer-events-none empty:before:text-slate-400 empty:before:content-['Start_writing…']"
        />
      </div>
    </div>
  );
}
