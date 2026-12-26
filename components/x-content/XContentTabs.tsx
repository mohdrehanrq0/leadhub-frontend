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
        </Link>
      ))}
    </nav>
  );
}
