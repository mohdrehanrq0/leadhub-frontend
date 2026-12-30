'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export function usePro() {
  const { activeWorkspaceId: w } = useAuth();
  const [plan, set] = useState<{ w: string; pro: boolean }>();
  useEffect(() => {
    if (!w) return;
    let live = true;
    const load = () =>
      api
        .get('/api/billing/plan')
        .then((r) => {
          if (live) set({ w, pro: r.data.data.isPro });
        })
        .catch(() => {
          if (live) set({ w, pro: false });
        });
    void load();
    window.addEventListener('focus', load);
    return () => {
      live = false;
      window.removeEventListener('focus', load);
    };
  }, [w]);
  return plan?.w === w ? plan?.pro : undefined;
}
export function Upgrade({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto my-6 max-w-xl rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-7 text-slate-900">
      <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
        GrowSeeker Pro
      </span>
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="my-3 text-sm leading-6 text-slate-600">{children}</p>
      <Link
        className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        href="/dashboard/billing"
      >
        Compare plans →
      </Link>
    </section>
  );
}
