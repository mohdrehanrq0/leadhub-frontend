'use client';
import {Upgrade,usePro} from '@/components/billing/PlanAccess';
import { ExtensionStatus } from '@/components/engagement/ExtensionStatus';
import { TrackingSettings } from '@/components/engagement/TrackingSettings';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { SettingsCard, SettingsPanel } from '@/components/settings/primitives';
import { btnOutline, btnPrimary } from '@/components/ui/styles';
import {
  base,
  inbox,
  modes,
  every,
  field,
  message,
  platform,
  type State,
  type Mode,
} from '@/components/engagement/data';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function Page() {
  const { activeWorkspaceId } = useAuth();
  return <Settings key={activeWorkspaceId} />;
}
function Settings() {
 const pro=usePro();
  const [data, set] = useState<State>();
  const [busy, lock] = useState(false);
  const [error, fail] = useState('');
  useEffect(() => {
    api
      .get(base)
      .then((r) => set(r.data.data))
      .catch((e) => fail(message(e)));
  }, []);
  if (!data) return <p role="status">{error || 'Loading preferences…'}</p>;
  const { settings: p, connections, posts, xEnabled } = data;
  const limits: ['autoLimit' | 'days' | 'daily' | 'xDaily', string, number][] = [
    ['autoLimit', 'Auto-published replies per day', 50],
    ...(data.tracking?.enabled ? [] : [['days', 'Days to monitor', 90] as ['days', string, number]]),
    ['daily', xEnabled ? 'LinkedIn AI requests per day' : 'AI requests per day', 250],
    ...(xEnabled ? [['xDaily', 'X AI requests per day', 250] as ['xDaily', string, number]] : []),
  ];
  const change = (patch: Partial<typeof p>) => set({ ...data, settings: { ...p, ...patch } });
  const automatic = p.mode === 'auto' || Object.values(p.overrides).includes('auto');
  /** Public replies without review need a clear yes. */
  const agreed = (mode: string) =>
    mode !== 'auto' ||
    automatic ||
    confirm(
      'Auto-publish posts public replies from your account without review. LinkedIn does not allow unapproved automation and may restrict or suspend accounts. Turn it on?',
    );
  async function save() {
    lock(true);
    try {
      await api.put(base + '/settings', { ...p, autoPublish: automatic });
      const refreshed=await api.get(base);
      set(refreshed.data.data);
      toast.success('Engagement settings saved');
    } catch (e) {
      toast.error(message(e));
    } finally {
      lock(false);
    }
  }
  if(pro===undefined)return <p>Checking your plan…</p>;
  if(!pro)return <SettingsPanel><SettingsCard title="Automatic replies" description={"Monitor posts for 40 days. "+(data.tracking?.enabled?"New posts are checked every two hours and older ones less often.":"Each post can be scanned every six hours.")+" Your daily allowance is 10 automatic replies and 50 Gemini requests across networks."}>
  <p className="mb-4 text-sm">Replies are public and use your personal Gemini key. Leave this off to respond directly on the platform.</p>
  {(['linkedin','x'] as const).filter(k=>k==='linkedin'||xEnabled).map(k=><label key={k} className="mr-4"><input type="checkbox" checked={p[k]} onChange={e=>change({[k]:e.target.checked})}/> {k==='linkedin'?'LinkedIn':'X'}</label>)}
  <label className="my-4 block"><input type="checkbox" checked={automatic&&!p.paused} onChange={e=>{const on=e.target.checked;if(on&&!agreed('auto'))return;change({mode:on?'auto':'off',paused:!on,overrides:{}})}}/> Publish replies automatically without review</label>
  <button className={btnPrimary} disabled={busy} onClick={save}>Save preferences</button></SettingsCard>
  <TrackingSettings data={data} locked/>
  <Upgrade title="Personalize your replies">Pro unlocks editing, approval before posting, a custom writing style and faster scans.</Upgrade></SettingsPanel>;
  return (
    <SettingsPanel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Engagement AI</h1>
        <Link className={btnOutline} href={inbox}>
          Open inbox
        </Link>
      </div>
      <ExtensionStatus data={data} settings />
      <SettingsCard
        title="Reply preferences"
        description="Personal to you in this workspace. New drafts use your own Gemini key."
      >
        <div className="grid gap-3 md:grid-cols-3">
          {(['off', 'review', 'auto'] as const).map((m) => (
            <button
              key={m}
              aria-pressed={p.mode === m}
              onClick={() => agreed(m) && change({ mode: m })}
              className={
                'rounded-xl border p-4 text-left text-sm ' +
                (p.mode === m
                  ? 'border-blue-500 bg-blue-50 text-blue-900'
                  : 'border-slate-200')
              }
            >
              <strong>{modes[m]}</strong>
              <span className="mt-2 block text-xs leading-5">
                {m === 'off'
                  ? 'Scan posts and save comments. No drafts.'
                  : m === 'review'
                    ? (xEnabled ? 'Draft replies to comments.' : 'Draft a reply to each comment.') +
                      ' Nothing is posted until you approve it.'
                    : (xEnabled ? 'On LinkedIn, draft' : 'Draft') +
                      ' and post replies to every comment except spam.'}
              </span>
            </button>
          ))}
        </div>
        {automatic && (
          <p role="note" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Auto-publish carries a risk of account restriction on LinkedIn. Keep the daily limit low
            and check the inbox often. If someone comments again on the same post, that reply waits for your
            approval.
          </p>
        )}
        <p className="my-4 text-sm leading-6 text-slate-600">
          The extension posts replies from your signed-in account, typing each one and leaving 3 to 4
          minutes between them. Chrome must be open.{' '}
          <Link href="/dashboard/settings/profile#gemini-key" className="text-blue-700">
            Manage Gemini key
          </Link>
        </p>
        <div className="flex flex-wrap gap-4 text-sm">
          {(
            [
              ['linkedin', 'Monitor LinkedIn'],
              ['x', 'Monitor X'],
              ['notify', 'Inbox alerts'],
              ['paused', 'Pause syncing, AI and sending'],
            ] as const
          )
            .filter(([k]) => k !== 'x' || xEnabled)
            .map(([k, label]) => (
              <label key={k}>
                <input
                  className="mr-2"
                  type="checkbox"
                  checked={p[k]}
                  onChange={(e) => change({ [k]: e.target.checked })}
                />
                {label}
              </label>
            ))}
        </div>
        {xEnabled && (
          <p className="mt-4 text-xs leading-5 text-slate-600">
            On X, drafts are written only for questions, buying intent and requests, across every post in a
            thread. Each X reply needs your approval, even when Auto-publish is on.
          </p>
        )}
      </SettingsCard>
      <SettingsCard
        title="Writing style"
        description="Your company brief, audience and recent approved replies guide the wording."
      >
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          {(['tone', 'language'] as const).map((k) => (
            <label key={k} className="capitalize">
              {k}
              <input
                className={field}
                value={p[k]}
                maxLength={k === 'tone' ? 80 : 40}
                onChange={(e) => change({ [k]: e.target.value })}
              />
            </label>
          ))}
          <label>
            Length
            <select
              className={field}
              value={p.length}
              onChange={(e) => change({ length: e.target.value as typeof p.length })}
            >
              <option value="brief">Brief</option>
              <option value="balanced">Balanced</option>
            </select>
          </label>
          <label className="sm:col-span-3">
            Personal instructions
            <textarea
              className={field}
              rows={3}
              value={p.instructions}
              maxLength={1500}
              onChange={(e) => change({ instructions: e.target.value })}
              placeholder="Keep it conversational. Ask a question only when it helps. Avoid sales pitches."
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          {(
            [
              ['emoji', 'Emojis'],
              ['questions', 'Follow-up questions'],
              ['promotion', 'Relevant product mentions'],
              ['links', 'Verified links'],
            ] as const
          ).map(([k, label]) => (
            <label key={k}>
              <input
                className="mr-2"
                type="checkbox"
                checked={p[k]}
                onChange={(e) => change({ [k]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </div>
      </SettingsCard>
      <TrackingSettings data={data} onChange={change} />
      <SettingsCard
        title="Limits and individual posts"
        description="Daily allowances reset at midnight UTC. Off and pause take priority over post settings."
      >
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          {!data.tracking?.enabled && (
          <label>
            Scan each post every
            <select
              className={field}
              value={p.syncMinutes}
              onChange={(e) => change({ syncMinutes: Number(e.target.value) })}
            >
              {[...new Set([30, 60, 180, 360, 720, 1440, p.syncMinutes])].map((m) => (
                <option key={m} value={m}>
                  {every(m)}
                </option>
              ))}
            </select>
          </label>
          )}
          {limits.map(([k, label, max]) => (
            <label key={k}>
              {label}
              <input
                type="number"
                className={field}
                min={1}
                max={max}
                value={p[k]}
                onChange={(e) => change({ [k]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
        <div className="mt-4 max-h-56 overflow-auto">
          {posts.map((post) => (
            <label
              key={post.id}
              className="flex items-center justify-between gap-2 border-t border-slate-100 py-2 text-sm"
            >
              <span className="truncate">
                {platform(post.platform)} · {post.body}
              </span>
              <select
                className="rounded border border-slate-200 p-2"
                value={
                  post.platform === 'x' && p.overrides[post.id] === 'auto'
                    ? 'review'
                    : p.overrides[post.id] || ''
                }
                onChange={(e) => {
                  if (!agreed(e.target.value)) return;
                  const overrides = { ...p.overrides };
                  if (e.target.value) overrides[post.id] = e.target.value as Mode;
                  else delete overrides[post.id];
                  change({ overrides });
                }}
              >
                <option value="">Default</option>
                <option value="off">Off</option>
                <option value="review">Approval</option>
                {post.platform !== 'x' && <option value="auto">Auto-publish</option>}
              </select>
            </label>
          ))}
        </div>
      </SettingsCard>
      <div className="sticky bottom-2 flex justify-end">
        <button className={btnPrimary} disabled={busy} onClick={save}>
          Save preferences
        </button>
      </div>
      {(['linkedin', 'x'] as const)
        .filter((k) => connections[k])
        .map((k) => (
          <button
            key={k}
            className={btnOutline}
            disabled={busy}
            onClick={async () => {
              try {
                await api.post(base + '/connection', { platform: k, token: null });
                set({ ...data, connections: { ...connections, [k]: undefined } });
              } catch (e) {
                toast.error(message(e));
              }
            }}
          >
            Disconnect previous {platform(k)} integration
          </button>
        ))}
    </SettingsPanel>
  );
}
