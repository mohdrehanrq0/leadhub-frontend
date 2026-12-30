'use client';
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import api from '@/lib/api';

export type Offer = { code: string; kind: 'months' | 'percent'; value: number };
type Coupon = Offer & { used: number; max_uses: number; expires_at: string; disabled: boolean };
const input =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900';
export function CouponAdmin() {
  const [rows, setRows] = useState<Coupon[]>([]);
  const [kind, setKind] = useState('months');
  const [busy, setBusy] = useState(false);
  const request = useCallback(async (method: string, body?: object) => {
    setBusy(true);
    try {
      const res = await api.request({ url: '/api/billing/coupons', method, data: body });
      setRows(res.data.data);
      if (method !== 'GET') toast.success(method === 'POST' ? 'Coupon created' : 'Coupon disabled');
      return true;
    } catch (e) {
      toast.error(
        (e as { response?: { data?: { message?: string } } }).response?.data?.message ||
          'Unable to manage coupons.',
      );
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    const id = setTimeout(() => void request('GET'), 0);
    return () => clearTimeout(id);
  }, [request]);
  return (
    <section className="rounded-2xl border border-indigo-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <h2 className="font-semibold">Pro coupons</h2>
        <span className="rounded-full bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">
          Admin only
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Free months end automatically. Discounts apply to every renewal of the new subscription. Expiry and
        disabling only stop new claims.
      </p>
      <form
        className="my-5 grid gap-3 text-sm font-medium sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const v = new FormData(f);
          if (
            await request('POST', {
              kind,
              code: v.get('code'),
              value: Number(v.get('value')),
              days: Number(v.get('days')),
              maxUses: Number(v.get('maxUses')),
            })
          )
            f.reset();
        }}
      >
        <label>
          Coupon code
          <input
            required
            name="code"
            placeholder="FOUNDER30"
            minLength={4}
            maxLength={32}
            pattern="[A-Za-z0-9_\-]+"
            className={input + ' uppercase'}
          />
        </label>
        <label>
          Benefit
          <select className={input} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="months">Free Pro months</option>
            <option value="percent">Recurring discount</option>
          </select>
        </label>
        <label>
          {kind === 'months' ? 'Free months (1–24)' : 'Discount % (1–99)'}
          <input
            key={kind}
            required
            name="value"
            type="number"
            min={1}
            max={kind === 'months' ? 24 : 99}
            defaultValue={kind === 'months' ? 1 : 20}
            className={input}
          />
        </label>
        <label>
          Maximum claims
          <input
            name="maxUses"
            type="number"
            min={1}
            max={100000}
            defaultValue={1}
            required
            className={input}
          />
        </label>
        <label>
          Valid for (days)
          <input name="days" type="number" min={1} max={730} defaultValue={30} required className={input} />
        </label>
        <button
          disabled={busy}
          className="self-end rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white disabled:opacity-50"
        >
          Create coupon
        </button>
      </form>
      {rows.length > 0 && (
        <>
          <p className="text-xs text-slate-500">Latest codes · Pending checkouts reserve a claim.</p>
          {rows.map((c) => (
            <div
              key={c.code}
              className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3 text-sm"
            >
              <button
                title="Copy code"
                className="break-all rounded-lg bg-slate-100 px-2 py-1 font-mono font-semibold"
                onClick={() =>
                  navigator.clipboard
                    .writeText(c.code)
                    .then(() => toast.success('Copied'))
                    .catch(() => toast.error('Select and copy the code.'))
                }
              >
                {c.code}
              </button>
              <span>
                {c.value}
                {c.kind === 'months' ? ' mo free' : '% off'}
              </span>
              <span>
                {c.used}/{c.max_uses} claims
              </span>
              <span className="text-slate-500">Expires {new Date(c.expires_at).toLocaleDateString()}</span>
              {c.disabled ? (
                'Disabled'
              ) : (
                <button
                  disabled={busy}
                  className="ml-auto font-medium text-red-700"
                  onClick={() => {
                    if (confirm('Disable ' + c.code + ' for new claims?'))
                      void request('PATCH', { code: c.code });
                  }}
                >
                  Disable
                </button>
              )}
            </div>
          ))}
        </>
      )}
    </section>
  );
}
