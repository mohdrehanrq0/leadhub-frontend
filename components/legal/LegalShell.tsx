import type { ReactNode } from 'react';
import Link from 'next/link';
import LeadHubBrandLockup from '../common/LeadHubBrandLockup';
import { LEGAL_LAST_UPDATED, LEGAL_NAV, LEGAL_POLICY_VERSION } from '../../lib/legal';

export function LegalShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#e8eef7_0%,_#f7f8fa_50%,_#eef1f5_100%)]">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
        <Link href="/">
          <LeadHubBrandLockup size={28} />
        </Link>
        <Link href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">
          Home
        </Link>
      </header>
      <article className="mx-auto max-w-3xl px-6 pb-16 pt-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: {LEGAL_LAST_UPDATED} · Policy version {LEGAL_POLICY_VERSION} · Draft for
          Indian counsel review — not legal advice
        </p>
        <nav className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-b border-slate-200/80 pb-4 text-sm text-slate-600">
          {LEGAL_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-slate-900">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 space-y-8 text-base leading-relaxed text-slate-700">{children}</div>
      </article>
      <footer className="border-t border-slate-200/80 bg-white/50 py-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <LeadHubBrandLockup size={22} />
          <p>
            Questions:{' '}
            <a className="font-medium text-slate-900 underline" href="mailto:legal@leadhub.io">
              legal@leadhub.io
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}
