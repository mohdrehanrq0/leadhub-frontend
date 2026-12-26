'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { IconArrowUpRight, IconCreditCard } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { SETTINGS_NAV, getActiveSettingsItem, isSettingsNavActive } from '@/lib/settings-nav';

export function SettingsChrome() {
  const pathname = usePathname();
  const router = useRouter();
  const active = getActiveSettingsItem(pathname);
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-7">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">Settings</p>
          <Link
            href="/dashboard/billing"
            className="flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
          >
            <IconCreditCard size={17} />
            Plan and billing
            <IconArrowUpRight size={14} />
          </Link>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          {active.name}
        </h1>
        <p className="mt-1 text-sm leading-6 text-slate-600">{active.description}</p>
        <nav aria-label="Settings sections" className="mt-5">
          <select
            aria-label="Settings section"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium lg:hidden"
            value={active.href}
            onChange={(e) => router.push(e.target.value)}
          >
            {SETTINGS_NAV.map((item) => (
              <option key={item.href} value={item.href}>
                {item.name}
              </option>
            ))}
          </select>
          <div className="hidden flex-wrap gap-1 lg:flex">
            {SETTINGS_NAV.map(({ href, name, icon: Icon }) => {
              const current = isSettingsNavActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                    current
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-100'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950',
                  )}
                >
                  <Icon size={17} />
                  {name}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
