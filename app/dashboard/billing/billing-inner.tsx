'use client';
import { action as trackAction } from '@/lib/posthog';

import React, { useCallback, useEffect, useState } from 'react';
import { CouponAdmin, type Offer } from '@/components/billing/CouponAdmin';
import { IconReceipt } from '@tabler/icons-react';
import { toast } from 'sonner';
import api from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { PageHeader } from '../../../components/layout/PageHeader';
import { detectIsIndiaUser } from '@/lib/currency';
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

type Usage = {
  isPro: boolean;
  proUntil: string | null;
  limits: Record<string, number | null>;
  used: Record<string, number>;
  canManageCoupons: boolean;
  subscription: { priceMinor?: number; status: string; provider: string } | null;
};
const sections = [
  [
    'Workspace',
    ['lists', 'Prospect lists'],
    ['campaigns', 'Active campaigns'],
    ['creators', 'Research profiles'],
  ],
  [
    'Monthly allowance',
    ['linkedin', 'LinkedIn posts'],
    ['linkedin_article', 'LinkedIn articles'],
    ['x', 'X posts'],
    ['x_article', 'X articles'],
    ['enrichment', 'Connection checks'],
    ['mcp', 'MCP tool calls'],
  ],
  ['Today', ['ai', 'Gemini requests'], ['replies', 'Automatic replies']],
] as const;
function WorkspaceBilling() {
  const [code, setCode] = useState('');
  const [offer, apply] = useState<Offer>();
  const [plan, set] = useState<Usage>();
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [historyError, setHistoryError] = useState(false);
  const [loading, busy] = useState(false);
  const [india, region] = useState(detectIsIndiaUser);
  const [error, fail] = useState('');
  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/api/billing/usage');
      set(data.data);
      if(data.data.isPro && data.data.subscription?.status==='active') trackAction('active_subscription_seen');
      fail('');
      const sub = data.data.subscription;
      if (sub && ['active', 'pending', 'cancelling', 'past_due'].includes(sub.status))
        region(sub.provider === 'razorpay');
      api
        .get('/api/credits/payments', { params: { limit: 20 } })
        .then((r) => {
          setPayments(r.data.data || []);
          setHistoryError(false);
        })
        .catch(() => setHistoryError(true));
    } catch {
      fail('Unable to load billing. Try again.');
    }
  }, []);
  useEffect(() => {
    const start = window.setTimeout(load, 0);
    window.addEventListener('focus', load);
    return () => {
      window.clearTimeout(start);
      window.removeEventListener('focus', load);
    };
  }, [load]);
  async function coupon(activate = false) {
    busy(true);
    try {
      const res = await api.post('/api/billing/coupons/' + (activate ? 'redeem' : 'preview'), { code });
      if (activate) {
        apply(undefined);
        setCode('');
        await load();
        toast.success('Pro activated. No automatic charges.');
      } else apply(res.data.data);
    } catch (e) {
      apply(undefined);
      toast.error(errorMessage(e, 'Could not apply code.'));
    } finally {
      busy(false);
    }
  }
  async function change(action: string) {
    if (
      loading ||
      (action === 'cancel' &&
        !confirm('Cancel automatic renewal? Paid access continues until your current period ends.'))
    )
      return;
    if(action==='start')trackAction('upgrade_clicked',india?'razorpay':'cryptomus');
    busy(true);
    try {
      const { data } = await api.post('/api/billing/subscription/' + action, {
        region: india ? 'IN' : 'INTL',
        coupon: action === 'start' && !plan?.subscription?.status?.includes('pending') ? offer : undefined,
      });
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      await load();
      toast.success(action === 'cancel' ? 'Cancellation confirmed' : 'Subscription checked');
    } catch (e) {
      toast.error(errorMessage(e, 'Could not update subscription.'));
    } finally {
      busy(false);
    }
  }
  if (!plan)
    return (
      <div className="p-6">{error ? <button onClick={load}>{error}</button> : 'Loading your plan…'}</div>
    );
  const state = plan.subscription?.status;
  const monthly = new Intl.NumberFormat(india ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: india ? 'INR' : 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(
    (state === 'pending' && plan.subscription?.priceMinor
      ? plan.subscription.priceMinor
      : Math.round(((india ? 49900 : 900) * (100 - (offer?.value || 0))) / 100)) / 100,
  );
  const pending = state === 'pending',
    managed = !!state && ['active', 'pending', 'past_due', 'cancelling', 'creating'].includes(state);
  return (
    <div className="mx-auto max-w-5xl space-y-5 text-slate-900">
      <PageHeader
        eyebrow="Workspace"
        title="Plan and usage"
        description="Track your limits and manage your subscription."
      />
      {error && <p role="alert">{error}</p>}
      <section className="grid gap-6 rounded-3xl bg-slate-950 p-6 text-white md:grid-cols-[1fr_auto] md:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">Current plan</p>
          <h2 className="my-2 text-3xl font-semibold">GrowSeeker {plan.isPro ? 'Pro' : 'Free'}</h2>
          <p className="max-w-lg text-sm leading-6 text-slate-300">
            {plan.isPro
              ? 'Campaign inbox, advanced research and custom reply controls are included.'
              : 'Keep unlimited prospects and sync all your connections. Pro adds 10 active campaigns, a shared campaign inbox, Patterns, Opportunities and customizable AI replies.'}
          </p>
          {plan.proUntil && plan.isPro && (
            <p className="mt-3 text-sm">Access through {new Date(plan.proUntil).toLocaleDateString()}</p>
          )}
          {managed && (
            <p className="mt-2 text-indigo-200">
              {plan.subscription?.provider} ·{' '}
              {state === 'cancelling' ? 'Renewal turned off' : state?.replace('_', ' ')}
            </p>
          )}
        </div>
        <div className="flex max-w-xs flex-col items-start gap-3 text-sm">
          {!managed && !plan.isPro && (
            <select
              aria-label="Billing region"
              className="rounded-lg bg-slate-800 p-2"
              value={india ? 'IN' : 'INTL'}
              onChange={(e) => region(e.target.value === 'IN')}
            >
              <option value="IN">India · Razorpay</option>
              <option value="INTL">International · Cryptomus</option>
            </select>
          )}
          {!managed && !plan.isPro && (
            <>
              <form
                className="flex w-full gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void coupon();
                }}
              >
                <input
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 uppercase placeholder:normal-case"
                  disabled={loading}
                  maxLength={32}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    apply(undefined);
                  }}
                />
                <button
                  type="submit"
                  disabled={loading || !code.trim()}
                  className="rounded-lg bg-white px-3 font-semibold text-indigo-800 disabled:opacity-60"
                >
                  Apply
                </button>
              </form>
              {offer?.kind === 'percent' && (
                <p className="text-emerald-300">{offer.value}% off every month on this subscription.</p>
              )}
              {offer?.kind === 'months' && (
                <>
                  <button
                    disabled={loading}
                    onClick={() => coupon(true)}
                    className="rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-slate-950"
                  >
                    Activate Pro free for {offer.value} {offer.value === 1 ? 'month' : 'months'}
                  </button>
                  <p>No card required. Access ends automatically.</p>
                </>
              )}
            </>
          )}
          {((!managed && !plan.isPro && offer?.kind !== 'months') || pending) && (
            <>
              <button
                disabled={loading || (!pending && !!code.trim() && !offer)}
                onClick={() => change('start')}
                className="rounded-xl bg-indigo-500 px-5 py-3 font-semibold hover:bg-indigo-600"
              >
                {pending ? 'Resume checkout' : 'Upgrade to Pro'} · {monthly}/month
              </button>
              <p className="text-xs leading-5 text-slate-300">
                Renews monthly after authorization. Cancel here anytime.{' '}
                {!india && 'A funded Cryptomus account is required.'}
              </p>
            </>
          )}
          {managed && (
            <button disabled={loading} onClick={() => change('refresh')} className="font-medium underline">
              Check payment status
            </button>
          )}
          {managed && state !== 'cancelling' && state !== 'creating' && (
            <button
              disabled={loading}
              onClick={() => change('cancel')}
              className="text-slate-300 underline"
            >
              {pending ? 'Cancel checkout' : 'Cancel renewal'}
            </button>
          )}
        </div>
      </section>
      {plan.canManageCoupons && <CouponAdmin />}
      {sections.map(([title, ...items]) => (
        <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold">{title}</h2>
          <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(([k, label]) => {
              const used = Number(plan.used[k] || 0),
                cap = plan.limits[k],
                ratio = cap ? used / cap : 0;
              return (
                <div key={k}>
                  <div className="flex justify-between gap-2 text-sm">
                    <span>{label}</span>
                    <strong className="tabular-nums">
                      {used} / {cap ?? '∞'}
                    </strong>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={
                        'h-full rounded-full ' +
                        (ratio >= 1 ? 'bg-rose-500' : ratio >= 0.8 ? 'bg-amber-500' : 'bg-indigo-500')
                      }
                      style={{ width: Math.min(100, ratio * 100) + '%' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <p className="text-xs leading-5 text-slate-500">
        Daily and calendar-month limits reset at midnight UTC. Scheduled posts reserve a slot in their
        scheduled month. Connection checks use the extension and count even when a profile has no visible
        email. Gemini uses your own key.
      </p>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <IconReceipt size={19} className="text-blue-600" />
            Earlier credit and prepaid purchases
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
            Earlier credit and prepaid purchases couldn’t load. Refresh to try again.
          </p>
        ) : payments.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">No previous purchases.</p>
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
    </div>
  );
}
