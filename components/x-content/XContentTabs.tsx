'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { XContentTab } from '@/lib/x-content';

export function XContentTabs({
  active,
  basePath = '/dashboard/x-content',
  publishedLabel = 'Posts',
  showSaved = true,
}: {
  active: XContentTab;
  basePath?: string;
  publishedLabel?: string;
  showSaved?: boolean;
}) {
  const tabs: { id: XContentTab; label: string }[] = [
    { id: 'drafts', label: 'Drafts' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'posts', label: publishedLabel },
    ...(showSaved ? [{ id: 'saved' as XContentTab, label: 'Saved Tweets' }] : []),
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
          {active === tab.id ? (
            <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-brand-main" />
          ) : null}
        </Link>
      ))}
    </nav>
  );
}
