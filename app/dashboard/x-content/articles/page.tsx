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
import { btnPrimary } from '@/components/ui/styles';
import { listXPosts, type XContentTab, type XPost } from '@/lib/x-content';

const DRAFT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'ready', label: 'Ready' },
  { id: 'submitted', label: 'Submitted' },
];

const PUBLISHED_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'needs_attention', label: 'Needs attention' },
  { id: 'cancelled', label: 'Cancelled' },
];

function parseTab(raw: string | null): 'drafts' | 'calendar' | 'posts' {
  if (raw === 'calendar' || raw === 'posts' || raw === 'drafts') return raw;
  return 'drafts';
}

function XArticlesPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get('tab'));

  const [articles, setArticles] = useState<XPost[]>([]);
  const [unplanned, setUnplanned] = useState<XPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filters = tab === 'posts' ? PUBLISHED_FILTERS : DRAFT_FILTERS;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      if (tab === 'calendar') {
        const [cal, unpl] = await Promise.all([
          listXPosts({ tab: 'calendar', contentType: 'article' }),
          listXPosts({ tab: 'unplanned', contentType: 'article' }),
        ]);
        setArticles(cal);
        setUnplanned(unpl);
      } else {
        const data = await listXPosts({
          tab,
          contentType: 'article',
          status: filter,
          q: search,
        });
        setArticles(data);
        setUnplanned([]);
      }
    } catch {
      toast.error('Failed to load X articles.');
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
      <Link href="/dashboard/x-content/articles/new" className={btnPrimary}>
        <IconPlus size={16} /> New X article
      </Link>
    ),
    [],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 animate-fade-in">
      <PageHeader
        eyebrow="X (Twitter)"
        title="X Articles"
        description="Write, format, schedule, and publish long-form X Premium articles via the LeadHub extension."
        actions={headerActions}
      />

      <XContentTabs
        active={tab}
        basePath="/dashboard/x-content/articles"
        publishedLabel="Articles"
        showSaved={false}
      />

      {tab !== 'calendar' ? (
        <ContentFilterBar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search X article titles and body…"
          filters={filters}
          activeFilter={filter}
          onFilterChange={setFilter}
        />
      ) : null}

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
      ) : tab === 'calendar' ? (
        <XCalendar
          posts={articles}
          unplanned={unplanned}
          basePath="/dashboard/x-content/articles"
          untitledLabel="Untitled X article"
        />
      ) : (
        <XPostsTable
          posts={articles}
          basePath="/dashboard/x-content/articles"
          untitledLabel="Untitled X article"
          emptyLabel={tab === 'posts' ? 'No X articles yet.' : 'No X article drafts yet.'}
          writeLabel={tab === 'posts' ? undefined : 'Write an X article'}
          onWrite={
            tab === 'drafts' ? () => router.push('/dashboard/x-content/articles/new') : undefined
          }
        />
      )}
    </div>
  );
}

export default function XArticlesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl h-48 animate-pulse rounded-xl bg-slate-100" />}>
      <XArticlesPageInner />
    </Suspense>
  );
}
