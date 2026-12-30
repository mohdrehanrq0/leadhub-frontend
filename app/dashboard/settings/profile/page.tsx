'use client';
import { GeminiSettings } from '@/components/settings/PersonalGemini';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { IconShieldCheck, IconTrash, IconDownload, IconFileText } from '@tabler/icons-react';
import { SettingsCard, SettingsPanel, settingsBtnSecondary } from '@/components/settings/primitives';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { LEGAL_NAV } from '@/lib/legal';

type PrivacyRequestRow = {
  id: string;
  type: 'export' | 'delete' | 'access';
  status: string;
  createdAt: string;
  notes: string | null;
};

export default function ProfileSettingsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<PrivacyRequestRow[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);

  const [requestError, setRequestError] = useState(false);
  const loadRequests = useCallback(async () => {
    try {
      const res = await api.get('/api/privacy/requests');
      setRequestError(false);
      setRequests(res.data?.data ?? []);
    } catch {
      // Table may not exist until SQL is applied — keep UI usable.
      setRequestError(true);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/api/privacy/requests', { signal: controller.signal })
      .then((res) => setRequests(res.data?.data ?? []))
      .catch(() => {
        if (!controller.signal.aborted) setRequestError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingRequests(false);
      });
    return () => controller.abort();
  }, []);

  const submitRequest = async (type: PrivacyRequestRow['type']) => {
    if (
      type === 'delete' &&
      !window.confirm(
        'Submit an account deletion request? GrowSeeker will verify your identity before deleting the account.',
      )
    )
      return;
    setSubmitting(type);
    try {
      await api.post('/api/privacy/requests', { type });
      toast.success(
        type === 'delete'
          ? 'Account deletion request submitted. We will verify and process manually.'
          : type === 'export'
            ? 'Data export request submitted.'
            : 'Access request submitted.',
      );
      await loadRequests();
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(message ?? 'Could not submit privacy request.');
    } finally {
      setSubmitting(null);
    }
  };

  if (!user) {
    return <div className="mx-auto h-40 max-w-4xl skeleton" />;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Your account';
  const isVerified = Boolean(user.emailVerifiedAt);
  const initial = user.firstName?.slice(0, 1) ?? user.email.slice(0, 1).toUpperCase();

  return (
    <SettingsPanel>
      <SettingsCard padded={false}>
        <div className="flex flex-wrap items-center gap-4 bg-gradient-to-r from-blue-50 via-white to-white p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-xl font-semibold uppercase text-white shadow-sm"
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1 basis-44 [overflow-wrap:anywhere]">
            <h2 className="text-xl font-semibold tracking-tight text-slate-950">{fullName}</h2>
            <p className="mt-1 text-sm text-slate-600">{user.email}</p>
          </div>
          <span
            className={
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ' +
              (isVerified ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800')
            }
          >
            <IconShieldCheck size={16} />
            {isVerified ? 'Email verified' : 'Pending verification'}
          </span>
        </div>
      </SettingsCard>
      <GeminiSettings />
      <SettingsCard
        title="Password"
        description="We’ll email you a link and a code to set a new password."
      >
        <Link
          className={settingsBtnSecondary}
          href={'/forgot-password?email=' + encodeURIComponent(user?.email || '')}
        >
          Reset password
        </Link>
      </SettingsCard>
      <SettingsCard
        title="Your data"
        description="Request access to your personal information or ask for a copy of your data."
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            className={settingsBtnSecondary}
            disabled={submitting !== null}
            onClick={() => void submitRequest('access')}
          >
            <IconFileText size={16} />
            {submitting === 'access' ? 'Submitting…' : 'Request access'}
          </button>
          <button
            type="button"
            className={settingsBtnSecondary}
            disabled={submitting !== null}
            onClick={() => void submitRequest('export')}
          >
            <IconDownload size={16} />
            {submitting === 'export' ? 'Submitting…' : 'Request export'}
          </button>
        </div>

        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Your requests
          </p>
          {loadingRequests ? (
            <p className="mt-2 text-sm text-slate-500">Loading…</p>
          ) : requestError ? (
            <p className="mt-2 text-sm text-amber-800">
              Request history unavailable.{' '}
              <button type="button" className="underline" onClick={() => void loadRequests()}>
                Try again
              </button>
            </p>
          ) : requests.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No privacy requests yet.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm text-slate-700">
              {requests.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2"
                >
                  <span>
                    <span className="font-medium capitalize">{r.type}</span>
                    <span className="text-slate-400"> · </span>
                    <span className="capitalize">{r.status.replace('_', ' ')}</span>
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(r.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Or email{' '}
          <a className="font-medium text-settings-accent underline" href="mailto:privacy@growseeker.com">
            privacy@growseeker.com
          </a>
          .
        </p>
      </SettingsCard>
      <SettingsCard title="Policies and support">
        {' '}
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
          {LEGAL_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-settings-accent hover:underline">
              {item.label}
            </Link>
          ))}
        </div>
      </SettingsCard>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-100 bg-white p-5">
        <div className="min-w-0 max-w-md">
          <h2 className="font-semibold text-slate-900">Delete account</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            We review deletion requests and verify your identity before closing your account.
          </p>
        </div>
        <button
          type="button"
          disabled={submitting !== null}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
          onClick={() => void submitRequest('delete')}
        >
          <IconTrash size={16} />
          {submitting === 'delete' ? 'Submitting…' : 'Request account deletion'}
        </button>
      </section>
    </SettingsPanel>
  );
}
