'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconPlus } from '@tabler/icons-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { ContentFilterBar } from '@/components/content/ContentFilterBar';
import { XCalendar } from '@/components/x-content/XCalendar';
import { XContentTabs } from '@/components/x-content/XContentTabs';
import { XPostsTable } from '@/components/x-content/XPostsTable';
import { XSavedTweetsView } from '@/components/x-content/XSavedTweetsView';
import { btnPrimary } from '@/components/ui/styles';
import { listXPosts, type XContentTab, type XPost } from '@/lib/x-content';

const DRAFT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'ready', label: 'Ready' },
  { id: 'submitted', label: 'Submitted' },
];

const POST_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'needs_attention', label: 'Needs attention' },
  { id: 'cancelled', label: 'Cancelled' },
];

function parseTab(raw: string | null): XContentTab {
  if (raw === 'calendar' || raw === 'posts' || raw === 'drafts' || raw === 'saved') return raw;
  return 'drafts';
}

function XContentPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get('tab'));

  const [posts, setPosts] = useState<XPost[]>([]);
  const [unplanned, setUnplanned] = useState<XPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filters = tab === 'posts' ? POST_FILTERS : DRAFT_FILTERS;

  const load = useCallback(async () => {
    if (tab === 'saved') {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      if (tab === 'calendar') {
        const [cal, unpl] = await Promise.all([
          listXPosts({ tab: 'calendar', contentType: 'posts_and_threads' }),
          listXPosts({ tab: 'unplanned', contentType: 'posts_and_threads' }),
        ]);
        setPosts(cal);
        setUnplanned(unpl);
      } else {
        const data = await listXPosts({
          tab,
          contentType: 'posts_and_threads',
          status: filter,
          q: search,
        });
        setPosts(data);
        setUnplanned([]);
      }
    } catch {
      toast.error('Failed to load X content.');
    } finally {
      setLoading(false);
    }
  }, [tab, filter, search]);

  useEffect(() => {
    setFilter('all');
    setSearch('');
  }, [tab]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), search ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  const headerActions = useMemo(
    () => (
      <Link href="/dashboard/x-content/new" className={btnPrimary}>
        <IconPlus size={16} /> New X post
      </Link>
    ),
    [],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 animate-fade-in">
      <PageHeader
        eyebrow="X (Twitter)"
        title="X Posts & Threads"
        description="Draft, schedule, and publish X posts, multi-tweet threads, quote posts, and auto first replies via the LeadHub extension."
        actions={headerActions}
      />

      <XContentTabs active={tab} />

      {tab === 'saved' ? (
        <XSavedTweetsView />
      ) : (
        <>
          {tab !== 'calendar' ? (
            <ContentFilterBar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search X post text…"
              filters={filters}
              activeFilter={filter}
              onFilterChange={setFilter}
            />
          ) : null}

          {loading ? (
            <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
          ) : tab === 'calendar' ? (
            <XCalendar posts={posts} unplanned={unplanned} />
          ) : (
            <XPostsTable
              posts={posts}
              emptyLabel={tab === 'posts' ? 'No X posts yet.' : 'No X drafts yet.'}
              writeLabel={tab === 'posts' ? undefined : 'Write an X post'}
              onWrite={tab === 'drafts' ? () => router.push('/dashboard/x-content/new') : undefined}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function XContentPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl h-48 animate-pulse rounded-xl bg-slate-100" />}>
      <XContentPageInner />
    </Suspense>
  );
}
