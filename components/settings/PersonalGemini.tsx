'use client';
import { useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { KeyRound, ExternalLink } from 'lucide-react';
import api from '@/lib/api';
import {
  SettingsCard,
  settingsBtnPrimary,
  settingsBtnSecondary,
  settingsInputClass,
} from './primitives';

const url = '/api/account/gemini';
type Prompt = { reason: 'add' | 'replace' | 'missing' | 'invalid'; done?: (ok: boolean) => void };
function promptForKey(reason: Prompt['reason']) {
  window.dispatchEvent(new CustomEvent('gemini-key', { detail: { reason } }));
}
export function GeminiSettings() {
  const [mask, setMask] = useState<string | null>();
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const refresh = () => {
      api
        .get(url, { signal: controller.signal })
        .then((r) => {
          setMask(r.data.data.maskedKey);
          setError('');
        })
        .catch(() => {
          if (!controller.signal.aborted) setError('Unable to load key status.');
        });
    };
    refresh();
    window.addEventListener('gemini-changed', refresh);
    const timer = location.hash === '#gemini-key' ? setTimeout(() => promptForKey('add'), 0) : undefined;
    return () => {
      clearTimeout(timer);
      controller.abort();
      window.removeEventListener('gemini-changed', refresh);
    };
  }, []);
  async function remove() {
    if (!confirm('Remove your Gemini key from GrowSeeker?')) return;
    setRemoving(true);
    try {
      await api.delete(url);
      setMask(null);
      setError('');
    } catch {
      setError('Could not remove key.');
    } finally {
      setRemoving(false);
    }
  }
  return (
    <SettingsCard
      title="Gemini API key"
      description="Personal to your account across workspaces. Google applies usage and billing to your own project."
    >
      <div className="flex flex-wrap items-center gap-3">
        <code className="text-sm text-slate-600">
          {mask === undefined ? 'Checking…' : mask || 'No key connected'}
        </code>
        <button
          type="button"
          className={settingsBtnSecondary}
          disabled={removing}
          onClick={() => promptForKey(mask ? 'replace' : 'add')}
        >
          {mask ? 'Replace key' : 'Add key'}
        </button>
        {mask && (
          <button
            type="button"
            disabled={removing}
            className="text-sm font-medium text-red-700"
            onClick={remove}
          >
            Remove
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
    </SettingsCard>
  );
}
export function GeminiDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<Prompt | null>(null);
  const [reason, setReason] = useState<Prompt['reason']>('add');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    function show(event: Event) {
      event.preventDefault();
      const prompt = (event as CustomEvent<Prompt>).detail;
      if (pending.current) {
        prompt.done?.(false);
        return;
      }
      pending.current = prompt;
      setReason(prompt.reason);
      setError('');
      dialog.current?.showModal();
    }
    window.addEventListener('gemini-key', show);
    return () => {
      window.removeEventListener('gemini-key', show);
      pending.current?.done?.(false);
      pending.current = null;
    };
  }, []);
  function finish(ok: boolean) {
    dialog.current?.querySelector('form')?.reset();
    dialog.current?.close();
    pending.current?.done?.(ok);
    pending.current = null;
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const key = new FormData(event.currentTarget).get('key');
    setBusy(true);
    setError('');
    try {
      await api.put(url, { key });
      window.dispatchEvent(new Event('gemini-changed'));
      finish(true);
    } catch (e) {
      setError((isAxiosError(e) && e.response?.data?.message) || 'Unable to save the key. Try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      aria-labelledby="gemini-title"
      aria-describedby="gemini-note"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) finish(false);
      }}
      className="m-auto w-[min(92vw,460px)] rounded-2xl bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-slate-950/45"
    >
      <form className="space-y-4" onSubmit={save}>
        <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
          <KeyRound size={22} />
        </div>
        <h2 id="gemini-title" className="text-xl font-semibold tracking-tight">
          {reason === 'invalid'
            ? 'Google rejected your Gemini key'
            : reason === 'missing'
              ? 'No Gemini API key on your account'
              : reason === 'replace'
                ? 'Replace your Gemini key'
                : 'Connect your Gemini key'}
        </h2>
        <p id="gemini-note" className="text-sm leading-6 text-slate-600">
          GrowSeeker encrypts your key and uses it only for your account. Google may charge your project
          for AI requests.
        </p>
        <a
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-700"
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
        >
          Get a key in Google AI Studio <ExternalLink size={14} />
        </a>
        <label className="block text-sm font-medium">
          Gemini API key
          <input
            type="password"
            name="key"
            className={settingsInputClass + ' mt-2 w-full'}
            placeholder="Paste your API key"
            autoComplete="off"
            required
            minLength={16}
            maxLength={512}
            disabled={busy}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            className={settingsBtnSecondary}
            onClick={() => finish(false)}
          >
            Cancel
          </button>
          <button disabled={busy} className={settingsBtnPrimary}>
            {busy
              ? 'Verifying…'
              : reason === 'missing' || reason === 'invalid'
                ? 'Save and continue'
                : 'Save key'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
