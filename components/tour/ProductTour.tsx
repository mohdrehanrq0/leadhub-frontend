'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { chromeStoreUrl, hasConnectedExtension } from '@/lib/chrome-extension';
import { ExtensionPrompt } from './ExtensionPrompt';
import { TourLayer } from './TourLayer';
import { Practice } from './Practice';
import './tour.css';
import api from '@/lib/api';
import { tourEvent } from '@/lib/posthog';
import {
  prompts,
  type Goal,
  type Details,
  destinations,
  guides,
  initialStep,
  tourSteps,
  type Guide,
  type Progress,
} from './guides';

export function ProductTour({ workspace, name, userId }: { userId: string; workspace: string; name?: string }) {
  const [connectedThisSession, setConnectedThisSession] = useState(false);
  useEffect(() => {
    const connected = () => setConnectedThisSession(true);
    window.addEventListener('tour:extension', connected);
    return () => window.removeEventListener('tour:extension', connected);
  }, []);
  const [replaying, setReplaying] = useState(false);
  const [practice, setPractice] = useState(false);
  const router = useRouter();
  const path = usePathname();
  const [rows, setRows] = useState<Progress[]>();
  const [run, setRun] = useState<{ step: number; details: Details }>();
  const queue = useRef(Promise.resolve());
  const progress = useRef<Progress[]>([]);
  const stale = useRef(false);

  useEffect(() => {
    let disposed = false;
    const load = async (replay: boolean) => {
      try {
        await queue.current;
        const result = await api.get('/api/onboarding/guides', {
          headers: { 'X-Workspace-ID': workspace },
        });
        if (disposed) return;
        const data: Progress[] = result.data.data;
        if (!Array.isArray(data)) throw Error();
        progress.current = data;
        stale.current = false;
        setRows(data);
        const start = replay ? 0 : initialStep(data);
        if (start !== null) {
          const stored = data.find((r) => r.guide === 'welcome')?.details;
          const details: Details = {
            goal: stored?.goal ?? 'both',
            done: (stored?.done ?? []).filter((task) => task !== 'extension'),
          };
          if (replay || !stored) tourEvent(replay ? 'tour_replayed' : 'tour_started', 0);
          setRun({ step: start, details });
          try {
            const tokens = await api.get('/api/extension/tokens', { timeout: 3000 });
            if (!disposed && hasConnectedExtension(tokens.data.data)) {
              setRun((r) =>
                r && !r.details.done.includes('extension')
                  ? { ...r, details: { ...r.details, done: [...r.details.done, 'extension'] } }
                  : r,
              );
            }
          } catch {
            /* Manual connection stays available. */
          }
        }
      } catch {
        if (replay && !disposed) toast.error('The tour could not load. Please try again.');
      }
    };
    const replay = () => {
      setPractice(false);
      setReplaying(true);
      void load(true).finally(() => { if (!disposed) setReplaying(false); });
    };
    void load(false);
    window.addEventListener('gs-replay-tour', replay);
    return () => {
      disposed = true;
      window.removeEventListener('gs-replay-tour', replay);
    };
  }, [workspace]);

  // Serialize rapid Next / Back clicks so older requests cannot overwrite a dismissal.
  const save = useCallback(
    (guide: Progress['guide'], state: Progress['state'], step: number, details?: Details) => {
      const current = progress.current.find((r) => r.guide === guide);
      if (current?.state === state && current.step === step && current.details === details) return;
      const revision = current?.revision ?? 0;
      const next = [
        ...progress.current.filter((r) => r.guide !== guide),
        { guide, state, step, details, revision: revision + 1 },
      ];
      progress.current = next;
      setRows(next);
      queue.current = queue.current.then(async () => {
        if (stale.current) return;
        try {
          await api.put(
            '/api/onboarding/guides',
            { guide, state, step, details, revision },
            { headers: { 'X-Workspace-ID': workspace }, timeout: 8000 },
          );
        } catch {
          stale.current = true;
          toast.error('Tour progress could not sync. Reload to resume the last saved step.');
        }
      });
    },
    [workspace],
  );

  const step = run?.step ?? 0;
  const task = run && step > 0 && step < 6 ? tourSteps(run.details.goal)[step - 1] : undefined;
  const url = destinations.find((d) => d[0] === task)?.[2];

  const seen = useRef<number | null>(null);

  useEffect(() => {
    if (!run) {
      seen.current = null;
      return;
    }
    save('welcome', 'active', step, run.details);
    if (seen.current !== step) {
      tourEvent('tour_step_viewed', step);
      seen.current = step;
    }
  }, [run, step, save]);

  const move = useCallback(
    (next: number, details: Details, fromSuccess = false) => {
      const target = destinations.find((d) => d[0] === tourSteps(details.goal)[next - 1])?.[2];
      if (
        !fromSuccess &&
        target &&
        target !== path &&
        document.querySelector('[data-unsaved="true"]') &&
        !window.confirm('Leave without saving your changes?')
      )
        return;
      setPractice(false);
      setRun({ step: next, details });
      if (target && path !== target) router.push(target, { scroll: false });
    },
    [router, path],
  );

  useEffect(() => {
    if (!task || !run || task === 'campaigns' || url !== path) return;
    const success = (event: Event) => {
      event.preventDefault();
      tourEvent('tour_task_completed', step, task);
      const done = Array.from(new Set([...run.details.done, task]));
      move(step + 1, { ...run.details, done }, true);
    };
    window.addEventListener('tour:' + task, success);
    return () => window.removeEventListener('tour:' + task, success);
  }, [path, task, url, run, step, move]);

  useEffect(() => {
    if (task !== 'extension' || path !== url || !run?.details.done.includes('extension')) return;
    const timer = setTimeout(() => move(step + 1, run.details), 1800);
    return () => clearTimeout(timer);
  }, [run, task, step, move, path, url]);

  if (run) {
    const { details } = run;
    const choose = (goal: Goal) => {
      tourEvent('tour_goal_selected', 0, goal);
      move(1, { ...details, goal });
    };
    const finish = (dest?: (typeof destinations)[number]) => {
      if (
        dest &&
        dest[2] !== path &&
        document.querySelector('[data-unsaved="true"]') &&
        !window.confirm('Leave without saving your changes?')
      )
        return;
      if (dest) tourEvent('tour_action_selected', step, dest[0]);
      const complete = step === 6;
      save('welcome', complete ? 'completed' : 'skipped', step, details);
      tourEvent(complete ? 'tour_completed' : 'tour_skipped', step);
      setPractice(false);
      setRun(undefined);
      if (dest) router.push(dest[2]);
    };
    const connected = task === 'extension' && details.done.includes('extension');
    const nextTask = tourSteps(details.goal).find((t) => t !== 'campaigns' && !details.done.includes(t));
    const recommended = destinations.find((d) => d[0] === (nextTask ?? 'campaigns'));
    return (
      <TourLayer task={task} step={step} onPage={path === url} onClose={() => finish()}>
        <div className="gs-row">
          <strong>GrowSeeker · {step + 1} of 7</strong>
          <progress max={7} value={step + 1} />
          <button onClick={() => finish()}>{step === 6 ? 'Finish' : 'Skip tour'}</button>
        </div>
        <div key={step} className="gs-step">
          {step === 0 ? (
            <>
              <h2>Welcome{name ? ', ' + name : ''}! What would you like to do first?</h2>
              <p>Try real tools or practice with examples. You can skip any step and replay from Help.</p>
              <div className="gs-buttons">
                <button onClick={() => choose('brand')}>Grow my personal brand</button>
                <button onClick={() => choose('leads')}>Generate leads</button>
                <button onClick={() => choose('both')}>Both</button>
              </div>
            </>
          ) : task ? (
            <>
              <h2>{connected ? '✓ Extension connected' : prompts[task][0]}</h2>
              <p>{connected ? 'You’re ready to sync. Moving to the next step…' : prompts[task][1]}</p>
              {task === 'extension' && !connected && (
                <p><a href={chromeStoreUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 underline underline-offset-4">Install GrowSeeker from the Chrome Web Store ↗</a></p>
              )}
              {task !== 'extension' && (practice || task === 'campaigns') && <Practice task={task} />}
              <div className="gs-buttons">
                <button onClick={() => move(step - 1, details)}>Back</button>
                {path !== url && <button onClick={() => move(step, details)}>Open this page</button>}
                {task !== 'extension' && task !== 'campaigns' && (
                  <button
                    aria-expanded={practice}
                    onClick={() => {
                      if (!practice) tourEvent('tour_sample_opened', step, task);
                      setPractice(!practice);
                    }}
                  >
                    {practice ? 'Close example' : 'Try an example'}
                  </button>
                )}
                <button className="gs-primary" onClick={() => move(step + 1, details)}>
                  {task === 'campaigns' || connected ? 'Continue →' : 'Do this later →'}
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>You’re ready{name ? ', ' + name : ''}!</h2>
              <p>Setup progress from this tour · Practice examples don’t count as real actions.</p>
              <ul className="gs-buttons">
                <li>✓ Profile ready</li>
                {destinations
                  .filter((d) => d[0] !== 'campaigns')
                  .map(([id]) => (
                    <li key={id}>
                      {details.done.includes(id) ? '✓ Done' : 'Later'} ·{' '}
                      {
                        {
                          research: 'Add creator',
                          linkedin: 'Save draft',
                          lists: 'Create list',
                          extension: 'Connect Chrome',
                          campaigns: '',
                        }[id]
                      }
                    </li>
                  ))}
              </ul>
              <div className="gs-buttons">
                <button onClick={() => move(5, details)}>Back</button>
                {recommended && (
                  <button className="gs-primary" onClick={() => finish(recommended)}>
                    {recommended[1]} →
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </TourLayer>
    );
  }
  const welcome = rows?.find((row) => row.guide === 'welcome');
  const prompt = !connectedThisSession && !replaying && (welcome?.state === 'completed' || welcome?.state === 'skipped')
    ? <ExtensionPrompt workspace={workspace} userId={userId} />
    : null;
  const key = (Object.keys(guides) as Guide[]).find((k) => guides[k][0] === path);
  if (
    !key ||
    !rows ||
    welcome?.state !== 'completed' ||
    rows.some((r) => r.guide === key)
  )
    return prompt;
  const [, title, ...items] = guides[key];
  return (
    <>
      {prompt}
      <details key={key} className="gs-quick">
        <summary>{title} · Quick guide</summary>
        <div className="flex items-center justify-between gap-2">
          <strong className="text-slate-900">{title} · Quick guide</strong>
          <button
            type="button"
            onClick={() => save(key, 'skipped', 0)}
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
        <ol className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-700">
          {items.map((item, i) => (
            <li key={item}>
              <span className="mr-1 inline-grid size-5 place-items-center rounded-full bg-blue-50 font-semibold text-blue-700">
                {i + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
      </details>
    </>
  );
}
