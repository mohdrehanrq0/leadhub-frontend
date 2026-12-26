'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, ChevronDown, PenLine, ArrowRight } from 'lucide-react';
import {
  analyzeStudioPost,
  previewStudioPost,
  type Interpretation,
  type StudioProfileDetail,
} from '@/lib/content-research';
import { createContentPost } from '@/lib/content-posts';
import { createXPost } from '@/lib/x-content';

const primary =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50';
const field =
  'block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal focus:outline-blue-500';
function Claim({
  label,
  item,
  source,
}: {
  label: string;
  item: Interpretation | null;
  source: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-3">
      <dt className="text-xs font-semibold text-slate-500">{label}</dt>
      <dd className="mt-1">{item?.value || 'Unclear from this post'}</dd>
      {item && (
        <dd>
          <details className="mt-2 text-xs text-slate-500">
            <summary className="cursor-pointer text-blue-700">
              {item.confidence} confidence · Evidence
            </summary>
            <blockquote className="mt-2 border-l-2 border-blue-300 pl-2">
              {source.slice(item.start, item.end)}
            </blockquote>
          </details>
        </dd>
      )}
    </div>
  );
}
export function InsightPanel({
  post,
}: {
  post: StudioProfileDetail['posts'][number];
}) {
  const [fresh, setFresh] = useState<typeof post.semanticAnalysis>(null);
  const a = post.semanticAnalysis || fresh;
  const [open, setOpen] = useState(false);
  const [writing, setWriting] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const source = post.bodyText?.trim()
    ? post.bodyText
    : post.abstractSummary || '';

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Could not complete this action. Please try again.',
      );
    } finally {
      setBusy('');
    }
  }
  if (!source.trim()) return null;
  return (
    <section className="mx-4 mb-3 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-slate-50 text-sm leading-relaxed text-slate-800 [overflow-wrap:anywhere]">
      <button
        type="button"
        aria-expanded={open}
        disabled={!!busy}
        className="flex w-full items-center gap-2 p-3 text-left font-semibold text-blue-700"
        onClick={() => {
          setError('');
          if (a) setOpen(!open);
          else
            void run('Checking…', async () => {
              setFresh(await analyzeStudioPost(post.id));
              setOpen(true);
            });
        }}
      >
        <Sparkles size={16} />
        {a ? 'Post breakdown' : busy || 'Check post text'}
        {a && (
          <>
            <span className="ml-auto text-xs font-medium capitalize text-slate-600">
              {a.format.replaceAll('_', ' ')}
            </span>
            <ChevronDown size={16} className={open ? 'rotate-180' : ''} />
          </>
        )}
      </button>
      {a && (
        <div hidden={!open} className="space-y-4 px-3 pb-4">
          <div>
            <h4 className="font-semibold">{a.topic}</h4>
            <p>{a.summary}</p>
            <p className="mt-2 text-xs text-slate-500">
              Local text rules · {a.confidence} confidence
              {a.partial ? ' · Partial source' : ''}. Labels are estimates.
            </p>
          </div>
          <dl className="grid gap-2 sm:grid-cols-2">
            <Claim label="Likely intent" item={a.intent} source={source} />
            <Claim
              label="Intended audience"
              item={a.audience}
              source={source}
            />
            {(a.painPoints.length ? a.painPoints : [null]).map((p, i) => (
              <Claim
                key={i}
                label="Reader pain point"
                item={p}
                source={source}
              />
            ))}
          </dl>
          <dl className="space-y-2">
            {[
              ['Hook', a.hook],
              ['Structure', a.structure],
              ['Reader takeaway', a.audienceValue],
              ['Call to action', a.cta],
            ].map(([k, v]) =>
              v ? (
                <div key={k}>
                  <dt className="inline font-semibold">{k} · </dt>
                  <dd className="inline">{v}</dd>
                </div>
              ) : null,
            )}
          </dl>
          {!writing ? (
            <button
              type="button"
              className={primary}
              onClick={() => setWriting(true)}
            >
              <PenLine size={16} />
              Write from this insight
            </button>
          ) : (
            <ResearchComposer ids={[post.id]} />
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="px-3 pb-3 text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}

export function ResearchComposer({
  ids,
  initialAngle = '',
  initialPlatform = 'linkedin',
}: {
  ids: string[];
  initialAngle?: string;
  initialPlatform?: 'linkedin' | 'x';
}) {
  const router = useRouter();
  const [platform, setPlatform] = useState<'linkedin' | 'x'>(initialPlatform);
  const [angle, setAngle] = useState(initialAngle);
  const [body, setBody] = useState('');
  const [review, setReview] = useState(false);
  const [outline, setOutline] = useState('');
  const [brief, setBrief] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [briefAngle, setBriefAngle] = useState('');
  const [saved, setSaved] = useState(false);

  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const limit = platform === 'x' ? 280 : 3000;
  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Could not complete this action. Please try again.',
      );
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="text-sm">
      <fieldset
        disabled={!!busy || saved}
        className="space-y-3 border-t border-blue-100 pt-4"
      >
        <legend className="px-1 font-semibold">Your original post</legend>
        <div className="flex gap-2">
          {(['linkedin', 'x'] as const).map((p) => (
            <button
              type="button"
              key={p}
              aria-pressed={platform === p}
              className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 aria-pressed:border-blue-600 aria-pressed:text-blue-700"
              onClick={() => setPlatform(p)}
            >
              {p === 'x' ? 'X' : 'LinkedIn'}
            </button>
          ))}
        </div>
        <label className="block font-medium">
          Your angle
          <textarea
            className={field}
            rows={3}
            maxLength={800}
            value={angle}
            onChange={(e) => setAngle(e.target.value)}
            placeholder="What did you try, learn or disagree with?"
          />
        </label>
        <p className="text-xs text-slate-500">
          GrowSeeker prepares an outline and a prompt locally. Nothing is sent to
          an AI provider. You can write here or paste the prompt into ChatGPT or
          Claude.
        </p>
        <button
          type="button"
          className={primary}
          disabled={angle.trim().length < 5}
          onClick={() =>
            void run('Preparing…', async () => {
              const result = await previewStudioPost(
                ids[0]!,
                platform,
                angle,
                ids.slice(1),
              );
              setBrief(result.prompt);
              setBriefAngle(platform + angle);
              setCopyStatus('');
              if (!body || body === outline) setBody(result.body);
              setOutline(result.body);
              setReview(true);
            })
          }
        >
          {busy === 'Preparing…'
            ? busy
            : review
              ? 'Refresh prompt'
              : 'Prepare writing brief'}
        </button>
        {review && (
          <>
            {briefAngle === platform + angle ? (
              <div className="space-y-2">
                <details>
                  <summary className="cursor-pointer text-sm text-blue-700">
                    Preview prompt for ChatGPT or Claude
                  </summary>
                  <textarea
                    readOnly
                    aria-label="Research prompt"
                    rows={7}
                    className={field}
                    value={brief}
                    onFocus={(e) => e.target.select()}
                  />
                </details>
                <button
                  type="button"
                  className="text-sm font-semibold text-blue-700"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(brief);
                      setCopyStatus('Copied. Paste it into your assistant.');
                    } catch {
                      setCopyStatus(
                        'Select and copy the text in Preview prompt.',
                      );
                    }
                  }}
                >
                  Copy prompt
                </button>
                <p role="status" className="text-xs text-slate-500">
                  {copyStatus}
                </p>
              </div>
            ) : (
              <p className="text-xs">
                Refresh the prompt to use your latest choices. Your draft stays
                intact.
              </p>
            )}
            <label className="block font-medium">
              Write or paste your draft
              <textarea
                rows={8}
                className={field}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={
                  body.length > limit ? 'text-red-600' : 'text-slate-500'
                }
              >
                {body.length} / {limit}
              </span>
              <button
                type="button"
                className={primary}
                disabled={!body.trim() || body.length > limit}
                onClick={() =>
                  void run('Saving…', async () => {
                    const save =
                      platform === 'x' ? createXPost : createContentPost;
                    const post = await save({
                      body: body.trim(),
                      status: 'draft',
                    });
                    setSaved(true);
                    router.push(
                      '/dashboard/' +
                        (platform === 'x' ? 'x-content' : 'content') +
                        '/' +
                        post.id,
                    );
                  })
                }
              >
                {busy === 'Saving…' ? busy : 'Save & open editor'}
                <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
