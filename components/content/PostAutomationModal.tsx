'use client';

import { useRef, useState } from 'react';
import { IconBolt, IconPaperclip, IconX } from '@tabler/icons-react';
import { toast } from 'sonner';
import { uploadContentMedia } from '@/lib/content-posts';
import {
  CHECK_INTERVAL_OPTIONS,
  DEFAULT_CHECK_INTERVAL_MINUTES,
  DEFAULT_REPLY_CONNECTED,
  DEFAULT_REPLY_NOT_CONNECTED,
  createPostAutomation,
  type PostAutomation,
} from '@/lib/post-automations';
import { btnOutline, btnPrimary, inputClass } from '@/components/ui/styles';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: (automation: PostAutomation) => void;
};

export function PostAutomationModal({ open, onClose, onCreated }: Props) {
  const [postUrl, setPostUrl] = useState('');
  const [postLabel, setPostLabel] = useState('');
  const [keywordsRaw, setKeywordsRaw] = useState('');
  const [dmTemplate, setDmTemplate] = useState(
    'Hey {{firstName}}, here is the link you asked for: ',
  );
  const [connectionNote, setConnectionNote] = useState('');
  const [publicReplyEnabled, setPublicReplyEnabled] = useState(true);
  const [replyConnected, setReplyConnected] = useState(DEFAULT_REPLY_CONNECTED);
  const [replyNotConnected, setReplyNotConnected] = useState(DEFAULT_REPLY_NOT_CONNECTED);
  const [checkIntervalMinutes, setCheckIntervalMinutes] = useState<number>(
    DEFAULT_CHECK_INTERVAL_MINUTES,
  );
  const [saving, setSaving] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const keywords = keywordsRaw
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    if (!postUrl.trim()) {
      toast.error('Paste a LinkedIn post URL.');
      return;
    }
    if (!keywords.length) {
      toast.error('Add at least one trigger keyword.');
      return;
    }
    if (!dmTemplate.trim()) {
      toast.error('Enter the DM message to send.');
      return;
    }
    try {
      setSaving(true);
      const created = await createPostAutomation({
        postUrl: postUrl.trim(),
        postLabel: postLabel.trim() || null,
        keywords,
        dmTemplate,
        connectionNote: connectionNote.trim() || null,
        publicReplyEnabled,
        publicReplyConnectedText: replyConnected.trim() || DEFAULT_REPLY_CONNECTED,
        publicReplyNotConnectedText: replyNotConnected.trim() || DEFAULT_REPLY_NOT_CONNECTED,
        checkIntervalMinutes,
      });
      toast.success('Comment-to-DM automation activated.');
      onCreated(created);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not create automation.';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-main/10 text-brand-main">
              <IconBolt size={15} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Attach Comment-to-DM</h2>
              <p className="text-xs text-slate-500">Works on any published LinkedIn post URL</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <IconX size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                LinkedIn post URL
              </label>
              <input
                type="url"
                required
                className={inputClass}
                placeholder="https://www.linkedin.com/posts/..."
                value={postUrl}
                onChange={(e) => setPostUrl(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Trigger keywords
              </label>
              <input
                className={inputClass}
                placeholder="framework, guide"
                value={keywordsRaw}
                onChange={(e) => setKeywordsRaw(e.target.value)}
              />
              <p className="mt-1 text-[11px] text-slate-400">Comma-separated · case-insensitive</p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Label (optional)
              </label>
              <input
                className={inputClass}
                placeholder="Framework lead magnet"
                value={postLabel}
                onChange={(e) => setPostLabel(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-slate-700">DM message</label>
              <div className="flex items-center gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,application/pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      setUploadingFile(true);
                      const uploaded = await uploadContentMedia(file);
                      if (uploaded.url) {
                        setDmTemplate((v) =>
                          v.endsWith('\n') || !v ? `${v}${uploaded.url}` : `${v}\n${uploaded.url}`,
                        );
                        toast.success(`Attached ${uploaded.name} link to DM.`);
                      }
                    } catch (err) {
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : 'Could not upload file. Paste a document link directly.',
                      );
                    } finally {
                      setUploadingFile(false);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingFile}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-200"
                >
                  <IconPaperclip size={11} />
                  {uploadingFile ? 'Uploading…' : 'Image / PDF'}
                </button>
                <button
                  type="button"
                  onClick={() => setDmTemplate((v) => `${v}{{firstName}}`)}
                  className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-200"
                >
                  + {'{{firstName}}'}
                </button>
              </div>
            </div>
            <textarea
              rows={4}
              className={`${inputClass} min-h-[96px] resize-y whitespace-pre-wrap leading-relaxed`}
              placeholder="Hey {{firstName}}, here is the framework: https://..."
              value={dmTemplate}
              onChange={(e) => setDmTemplate(e.target.value)}
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Exact spacing &amp; line breaks preserved · Drag bottom-right corner to expand
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Check post every
              </label>
              <select
                className={inputClass}
                value={checkIntervalMinutes}
                onChange={(e) => setCheckIntervalMinutes(Number(e.target.value))}
              >
                {CHECK_INTERVAL_OPTIONS.map((opt) => (
                  <option key={opt.minutes} value={opt.minutes}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-400">Min 2h · Max 6h</p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Connection note (optional)
              </label>
              <input
                className={inputClass}
                maxLength={300}
                placeholder="Leave blank to send without a note"
                value={connectionNote}
                onChange={(e) => setConnectionNote(e.target.value)}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-800">Auto public reply</p>
                <p className="text-[11px] text-slate-500">
                  Replies to their comment based on connection status
                </p>
              </div>
              <input
                type="checkbox"
                checked={publicReplyEnabled}
                onChange={(e) => setPublicReplyEnabled(e.target.checked)}
                className="h-4 w-4 accent-brand-main"
              />
            </div>
            {publicReplyEnabled ? (
              <div className="grid gap-2 pt-1">
                <div>
                  <label className="mb-0.5 block text-[11px] font-medium text-emerald-700">
                    If connected (after DM)
                  </label>
                  <input
                    className={inputClass}
                    value={replyConnected}
                    onChange={(e) => setReplyConnected(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-0.5 block text-[11px] font-medium text-amber-700">
                    If not connected (after invite)
                  </label>
                  <input
                    className={inputClass}
                    value={replyNotConnected}
                    onChange={(e) => setReplyNotConnected(e.target.value)}
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className={btnOutline}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Activating…' : 'Activate Auto-DM'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
