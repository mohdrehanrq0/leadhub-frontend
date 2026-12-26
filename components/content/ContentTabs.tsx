'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { ContentTab } from '@/lib/content-posts';

export function ContentTabs({
  active,
  basePath = '/dashboard/content',
  publishedLabel = 'Posts',
}: {
  active: ContentTab;
  basePath?: string;
  publishedLabel?: string;
}) {
  const tabs: { id: ContentTab; label: string; badge?: string }[] = [
    { id: 'drafts', label: 'Drafts' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'posts', label: publishedLabel },
    ...(basePath === '/dashboard/content'
      ? [{ id: 'automations' as ContentTab, label: 'Auto-DM', badge: 'New' }]
      : []),
  ];
  return (
    <nav className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          aria-current={active === tab.id ? 'page' : undefined}
          href={`${basePath}?tab=${tab.id}`}
          className={cn(
            'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition',
            active === tab.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50',
          )}
        >
          {tab.label}
          {tab.badge ? (
            <span className="rounded-full bg-brand-main/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-main">
              {tab.badge}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}
