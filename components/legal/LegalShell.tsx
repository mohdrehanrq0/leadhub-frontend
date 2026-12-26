import type { ReactNode } from 'react';
import Link from 'next/link';
import LeadHubBrandLockup from '../common/LeadHubBrandLockup';
import { LEGAL_LAST_UPDATED, LEGAL_NAV, LEGAL_POLICY_VERSION } from '../../lib/legal';

export function LegalShell({ title, children }: { title: string; children: ReactNode }) {
  const contact = title.startsWith('Contact');
  return (
    <div id="top" className="min-h-screen bg-[#f5f8ff] text-slate-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <Link href="/">
          <LeadHubBrandLockup size={36} />
        </Link>
        <Link href="/" className="text-sm font-medium text-blue-700">
          ← Back to GrowSeeker
        </Link>
      </header>
      <main className="mx-auto grid max-w-6xl gap-6 px-5 pb-14 pt-4 lg:grid-cols-[215px_minmax(0,1fr)]">
        <nav
          aria-label="Legal and support"
          className="flex flex-wrap gap-1 self-start text-sm lg:sticky lg:top-8 lg:flex-col"
        >
          {LEGAL_NAV.map(({ href, label }) => {
            const current = title.startsWith(
              label
                .replace('Refunds', 'Refund')
                .replace('Cookies', 'Cookie')
                .replace('DPA', 'Data Processing'),
            );
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? 'page' : undefined}
                className={
                  'rounded-xl px-4 py-3 font-medium ' +
                  (current ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-blue-100')
                }
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <article className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-br from-[#0b1c44] to-blue-700 p-6 text-white sm:p-11">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-blue-200">
              GrowSeeker / {contact ? 'Support' : 'Policies'}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
            {!contact && (
              <p className="mt-5 text-sm text-blue-100">
                Updated {LEGAL_LAST_UPDATED} · Version {LEGAL_POLICY_VERSION}
                <br />
                Draft for review by Indian counsel
              </p>
            )}
          </div>
          <div className="space-y-9 p-6 leading-7 text-slate-700 [overflow-wrap:anywhere] sm:p-11">
            {children}
          </div>
          <footer className="flex flex-wrap justify-between gap-3 border-t border-slate-200 p-6 text-sm font-semibold text-blue-700 sm:px-11">
            <Link href="/contact">Contact GrowSeeker</Link>
            <a href="#top">Back to top ↑</a>
          </footer>
        </article>
      </main>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}
