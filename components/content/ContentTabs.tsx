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
    <nav className="flex gap-1 border-b border-slate-200">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={`${basePath}?tab=${tab.id}`}
          className={cn(
            'relative inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition',
            active === tab.id ? 'text-brand-main' : 'text-slate-500 hover:text-slate-800',
          )}
        >
          {tab.label}
          {tab.badge ? (
            <span className="rounded-full bg-brand-main/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-main">
              {tab.badge}
            </span>
          ) : null}
          {active === tab.id ? (
            <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-brand-main" />
          ) : null}
        </Link>
      ))}
    </nav>
  );
}
