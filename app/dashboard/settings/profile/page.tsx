'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { IconMail, IconShieldCheck, IconUserCircle } from '@tabler/icons-react';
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

  const loadRequests = useCallback(async () => {
    try {
      const res = await api.get('/api/privacy/requests');
      setRequests(res.data?.data ?? []);
    } catch {
      // Table may not exist until SQL is applied — keep UI usable.
      setRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const submitRequest = async (type: PrivacyRequestRow['type']) => {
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

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || '—';
  const isVerified = Boolean(user.emailVerifiedAt);
  const initial = user.firstName?.slice(0, 1) ?? user.email.slice(0, 1).toUpperCase();

  return (
    <SettingsPanel>
      <SettingsCard padded={false}>
        <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-settings-mid text-lg font-semibold text-settings-accent">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold tracking-tight text-settings-ink">{fullName}</p>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <dl className="divide-y divide-slate-100">
          <div className="flex items-start gap-3 px-5 py-4">
            <IconUserCircle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Full name</dt>
              <dd className="mt-0.5 text-sm text-slate-900">{fullName}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3 px-5 py-4">
            <IconMail className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Email</dt>
              <dd className="mt-0.5 text-sm text-slate-900">{user.email}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3 px-5 py-4">
            <IconShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Email verification
              </dt>
              <dd className="mt-1">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {isVerified ? 'Verified' : 'Pending verification'}
                </span>
              </dd>
            </div>
          </div>
        </dl>
      </SettingsCard>

      <SettingsCard title="Legal & privacy">
        <p className="text-sm text-slate-600">
          Review policies and submit access, export, or account deletion requests. Run-level
          deletion remains available in History. Full account closure is fulfilled manually after
          verification.
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
          {LEGAL_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-settings-accent hover:underline">
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            className={settingsBtnSecondary}
            disabled={submitting !== null}
            onClick={() => void submitRequest('access')}
          >
            {submitting === 'access' ? 'Submitting…' : 'Request access'}
          </button>
          <button
            type="button"
            className={settingsBtnSecondary}
            disabled={submitting !== null}
            onClick={() => void submitRequest('export')}
          >
            {submitting === 'export' ? 'Submitting…' : 'Request export'}
          </button>
          <button
            type="button"
            className={settingsBtnSecondary}
            disabled={submitting !== null}
            onClick={() => void submitRequest('delete')}
          >
            {submitting === 'delete' ? 'Submitting…' : 'Request account deletion'}
          </button>
        </div>

        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Your requests
          </p>
          {loadingRequests ? (
            <p className="mt-2 text-sm text-slate-500">Loading…</p>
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
          <a className="font-medium text-settings-accent underline" href="mailto:privacy@leadhub.io">
            privacy@leadhub.io
          </a>
          .
        </p>
      </SettingsCard>
    </SettingsPanel>
  );
}
