'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { IconCheck, IconLoader2, IconReceipt, IconSparkles } from '@tabler/icons-react';
import { toast } from 'sonner';
import api from '../../../lib/api';
import { BYOK_UI_ENABLED } from '../../../lib/features';
import { useAuth } from '../../../context/AuthContext';
import { PageHeader } from '../../../components/layout/PageHeader';
import { detectIsIndiaUser, formatPackPrice } from '../../../lib/currency';
import { CreditCheckoutModal, type CreditPack } from '../../../components/billing/CreditCheckoutModal';

type PlanInfo = {
  plan: 'free' | 'pro';
  status: string;
  proUntil: string | null;
  isPro: boolean;
  upgradeUrl: string;
  periodDays: number;
  proPack: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    priceInrPaise: number;
    priceUsdCents: number;
    isActive: boolean;
  } | null;
};

type PaymentRow = {
  id: string;
  status: string;
  amount: number;
  currency: string;
  creditsGranted: number;
  paymentProvider: string;
  description: string | null;
  createdAt: string;
  paidAt: string | null;
};

function errorMessage(err: unknown, fallback: string) {
  if (typeof err === 'object' && err && 'response' in err) {
    const response = (err as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message ?? fallback;
  }
  return fallback;
}

export default function BillingPage() {
  const { activeWorkspaceId } = useAuth();
  if (!activeWorkspaceId)
    return <p className="p-6 text-sm text-slate-600">Select a workspace to view billing.</p>;
  return <WorkspaceBilling key={activeWorkspaceId} />;
}

function WorkspaceBilling() {
  const searchParams = useSearchParams();
  const [historyError, setHistoryError] = useState(false);
  const isIndia = detectIsIndiaUser();

  const [plan, setPlan] = useState<PlanInfo | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutPack, setCheckoutPack] = useState<CreditPack | null>(null);
  const [pollingCrypto, setPollingCrypto] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [planRes, payRes] = await Promise.all([
        api.get('/api/billing/plan'),
        api.get('/api/credits/payments', { params: { limit: 20 } }).catch(() => null),
      ]);
      setPlan(planRes.data.data);
      setHistoryError(!payRes);
      setPayments(payRes?.data.data ?? []);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to load billing.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const payment = searchParams.get('payment');
    const orderId = searchParams.get('order_id');
    if (payment !== 'cryptomus' || !orderId) return;

    let cancelled = false;
    let attempts = 0;
    setPollingCrypto(true);

    const poll = async () => {
      while (!cancelled && attempts < 40) {
        attempts += 1;
        try {
          const res = await api.get('/api/credits/cryptomus/status', {
            params: { order_id: orderId },
          });
          const status = res.data.data?.status;
          if (status === 'succeeded') {
            toast.success('Payment confirmed — Pro is active.');
            await load();
            setPollingCrypto(false);
            return;
          }
          if (status === 'failed' || status === 'cancelled') {
            toast.error('Payment failed or was cancelled.');
            setPollingCrypto(false);
            return;
          }
        } catch {
          // keep polling
        }
        await new Promise((r) => setTimeout(r, 3000));
      }
      if (!cancelled) {
        toast.message('Still confirming payment… check back shortly.');
        setPollingCrypto(false);
      }
    };

    void poll();
    return () => {
      cancelled = true;
    };
  }, [searchParams, load]);

  if (loading && !plan) {
    return <div className="h-40 max-w-4xl skeleton" />;
  }

  if (!plan)
    return (
      <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-semibold">Billing could not load</h1>
        <button type="button" className="mt-3 font-medium text-blue-700" onClick={() => void load()}>
          Try again
        </button>
      </section>
    );
  const proPack = plan.proPack?.isActive ? plan.proPack : null;
  const price = proPack
    ? formatPackPrice(proPack.priceInrPaise, proPack.priceUsdCents, isIndia ? 'INR' : 'USD')
    : null;
  const checkoutAsPack: CreditPack | null = proPack
    ? {
        id: proPack.id,
        slug: proPack.slug,
        name: proPack.name,
        description: proPack.description,
        credits: 0,
        priceInrPaise: proPack.priceInrPaise,
        priceUsdCents: proPack.priceUsdCents,
        isCustom: false,
        isActive: proPack.isActive,
      }
    : null;

  return (
    <div className="mx-auto max-w-5xl space-y-5 text-slate-900">
      <PageHeader
        eyebrow="Workspace"
        title="Billing"
        description="Manage your plan and review recent payments."
        actions={
          <Link
            className="text-sm font-semibold text-blue-700 hover:underline"
            href="/dashboard/settings/profile"
          >
            Account settings →
          </Link>
        }
      />

      {pollingCrypto && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <IconLoader2 size={16} className="animate-spin" />
          Confirming crypto payment…
        </div>
      )}

      <section className="grid items-center gap-6 rounded-3xl bg-gradient-to-br from-[#0d1935] via-[#16377a] to-blue-600 p-6 text-white sm:grid-cols-[1fr_auto] sm:p-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-blue-200">Current plan</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">
            {plan.isPro ? 'GrowSeeker Pro' : 'GrowSeeker Free'}
          </h2>
          <p className="mt-2 text-sm text-blue-100">
            {plan.isPro
              ? plan.proUntil
                ? 'Active until ' +
                  new Date(plan.proUntil).toLocaleDateString(undefined, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : 'Pro access is active'
              : 'Save profiles and import people who comment on posts.'}
          </p>
        </div>
        {checkoutAsPack ? (
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
            <p className="text-sm text-blue-100">
              <strong className="mr-1 text-2xl font-semibold text-white">{price}</strong> for{' '}
              {plan.periodDays} days
            </p>
            <button
              type="button"
              disabled={loading || pollingCrypto}
              onClick={() => setCheckoutPack(checkoutAsPack)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-60"
            >
              <IconSparkles size={17} />
              {plan.isPro ? 'Extend Pro' : 'Upgrade to Pro'}
            </button>
            <p className="mt-2 text-center text-xs text-blue-100">Prepaid · No automatic renewal</p>
          </div>
        ) : (
          <Link className="text-sm underline" href="/contact">
            Checkout unavailable · Contact support
          </Link>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">{plan.isPro ? 'Included with Pro' : 'What Pro adds'}</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {[
              'Import people who reacted to a post',
              'Import People Search results and event attendees',
              'Export results to CSV',
              'Withdraw pending invitations',
            ].map((label) => (
              <li key={label} className="flex items-start gap-2">
                <IconCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                {label}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Payments and renewals</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Each purchase adds {plan.periodDays} days of Pro access. To stop, skip the next purchase.
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isIndia
              ? 'Pay in INR with Razorpay or choose Cryptomus for a USD quote.'
              : 'Pay with Cryptomus. Your checkout total is shown in USD.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-blue-700">
            <Link href="/refund-policy">Refund policy ↗</Link>
            <Link href="/contact">Billing support ↗</Link>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <IconReceipt size={19} className="text-blue-600" />
            Payment history
          </h2>
          <button
            type="button"
            disabled={loading}
            onClick={() => void load()}
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
        {historyError ? (
          <p role="alert" className="text-sm text-amber-800">
            Payment history couldn’t load. Refresh to try again.
          </p>
        ) : payments.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
            No payments yet. Future purchases will appear here.
          </p>
        ) : (
          <>
            <p className="text-xs text-slate-500">Up to 20 recent payments</p>
            <ul className="mt-2 divide-y divide-slate-100">
              {payments.map((payment) => (
                <li key={payment.id} className="flex flex-wrap items-center gap-3 py-4 text-sm">
                  <div className="min-w-36 flex-1 break-words">
                    <p className="font-medium">{payment.description || 'Payment'}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {payment.paymentProvider} ·{' '}
                      {new Date(payment.paidAt || payment.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={
                      'rounded-full px-2 py-1 text-xs font-medium capitalize ' +
                      (payment.status === 'succeeded'
                        ? 'bg-emerald-50 text-emerald-800'
                        : payment.status === 'failed'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-slate-100 text-slate-700')
                    }
                  >
                    {payment.status}
                  </span>
                  <strong className="min-w-20 text-right font-semibold tabular-nums">
                    {(payment.amount / 100).toLocaleString(undefined, {
                      style: 'currency',
                      currency: payment.currency,
                    })}
                  </strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {BYOK_UI_ENABLED && (
        <p className="text-xs text-text-200">
          Need API keys?{' '}
          <Link href="/dashboard/settings/api-keys" className="font-semibold text-primary underline">
            Configure BYOK providers
          </Link>
        </p>
      )}

      <CreditCheckoutModal
        periodDays={plan.periodDays}
        pack={checkoutPack}
        open={Boolean(checkoutPack)}
        onClose={() => setCheckoutPack(null)}
        onSuccess={() => void load()}
      />
    </div>
  );
}
