'use client';
import { action as trackAction } from '@/lib/posthog';

import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { AuthSplitLayout } from '../layout/AuthSplitLayout';
import s from './Access.module.css';

const fields = [
  ['author', 'Author name', 'Maya Shah', 180],
  ['brand', 'Company or personal brand', 'Northline Studio', 255],
  [
    'offer',
    'What do you help customers do?',
    'We redesign checkout pages so more shoppers complete their orders.',
    1200,
  ],
  ['audience', 'Who is your ideal customer?', 'Founders of small online stores in the UK', 500],
  [
    'problem',
    'What problem brings them to you?',
    'Shoppers abandon their carts on mobile because checkout takes too long.',
    800,
  ],
  ['tone', 'Writing style (optional)', 'Friendly and direct, with specific examples', 200],
] as const;
type Brief = Record<(typeof fields)[number][0], string>;

export default function ContentBrief({ setup = false }: { setup?: boolean }) {
  const { activeWorkspaceId, user, refreshOnboardingStatus, logout } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<Brief | null>(null);
  const [editable, allow] = useState(false);
  const [step, go] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState('');
  const [saved, confirm] = useState(false);
  const [attempt, retry] = useState(0);
  const defaultName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/api/onboarding/brief', {
        signal: controller.signal,
        headers: { 'X-Workspace-ID': activeWorkspaceId },
      })
      .then(({ data: { data: profile } }) => {
        if (controller.signal.aborted) return;
        const { editable, ...values } = profile;
        allow(editable);
        setData({ ...values, author: values.author || defaultName });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          fail('Your profile couldn’t load. Check your connection and retry.');
      });
    return () => controller.abort();
  }, [activeWorkspaceId, defaultName, attempt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !editable || busy) return;
    fail('');
    if (
      visible.some(([key, , , max]) => (key !== 'tone' && !data[key].trim()) || data[key].length > max)
    ) {
      fail('Fill in each required field and check the character limits.');
      return;
    }
    if (setup && !step) {
      go(1);
      return;
    }
    setBusy(true);
    try {
      await api.put('/api/onboarding/brief', data, { headers: { 'X-Workspace-ID': activeWorkspaceId } });
      trackAction(setup?'onboarding_completed':'brief_saved');
      if (setup) {
        await refreshOnboardingStatus();
        router.replace('/dashboard/content/research');
      } else confirm(true);
    } catch {
      fail('We couldn’t save your changes. Your answers are still here. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const visible = setup ? fields.slice(step * 3, step * 3 + 3) : fields;
  const form = (
    <form className={s.form} onSubmit={submit}>
      {setup && (
        <div className={s.steps} aria-label={'Step ' + (step + 1) + ' of 2'}>
          <i />
          <i data-active={!!step} />
        </div>
      )}
      {!data && !error && <p role="status">Loading profile…</p>}
      {data && !editable && (
        <p className={s.notice}>Your workspace owner or admin manages this shared profile.</p>
      )}
      {data &&
        visible.map(([key, label, placeholder, maxLength]) => {
          const props = {
            placeholder,
            maxLength,
            required: key !== 'tone',
            value: data[key],
            disabled: busy || !editable,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
              setData({ ...data, [key]: e.target.value });
              confirm(false);
              fail('');
            },
          };
          return (
            <label key={key}>
              {label}
              {key === 'offer' || key === 'problem' || key === 'audience' ? (
                <textarea rows={3} {...props} />
              ) : (
                <input {...props} />
              )}
              {data[key].length > maxLength && <small>Shorten to {maxLength} characters.</small>}
              {key === 'brand' && setup && <small>Working solo? Your own name works too.</small>}
            </label>
          );
        })}
      {error && (
        <div className={s.error} role="alert">
          {error}{' '}
          {!data && (
            <button
              type="button"
              onClick={() => {
                fail('');
                retry(attempt + 1);
              }}
            >
              Retry
            </button>
          )}
        </div>
      )}
      {saved && (
        <div className={s.notice} role="status">
          Profile saved to Research Studio.
        </div>
      )}
      {editable && data && (
        <button className={s.primary} disabled={busy}>
          {busy ? 'Saving…' : setup ? (step ? 'Open Research Studio' : 'Continue') : 'Save profile'}
          {setup ? <ArrowRight size={18} /> : <Check size={18} />}
        </button>
      )}
      {setup && (
        <div className={s.links}>
          {step ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                go(0);
                fail('');
              }}
            >
              Back
            </button>
          ) : (
            <span>Step 1 of 2</span>
          )}
          <button type="button" disabled={busy} onClick={() => void logout()}>
            Sign out
          </button>
        </div>
      )}
    </form>
  );
  return setup ? (
    <AuthSplitLayout
      title={step ? 'Who do you want to reach?' : 'Introduce your brand.'}
      subtitle={
        step
          ? 'Step 2 of 2 · Describe the buyers you want to reach and the problem they face.'
          : 'Step 1 of 2 · Your author name and offer give Research Studio context for your content.'
      }
      panelTitle={step ? 'Start with a real customer.' : 'Make your offer clear.'}
      panelSubtitle={
        step
          ? 'Think of one person you’d love to work with. What would they ask you on a first call?'
          : 'Your workspace can reuse this profile in Research Studio and connected writing assistants. Change it anytime in Settings.'
      }
    >
      {form}
    </AuthSplitLayout>
  ) : (
    <section className={s.settings}>
      <h2>Content &amp; audience</h2>
      <p>
        This shared workspace profile guides Research Studio, content packs and connected writing
        assistants. Keep private details out of it.
      </p>
      {form}
    </section>
  );
}
