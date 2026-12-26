'use client';

import { ContentCalendar } from '@/components/content/ContentCalendar';
import type { XPost } from '@/lib/x-content';

export function XCalendar({
  posts,
  unplanned,
  basePath = '/dashboard/x-content',
  untitledLabel = 'Untitled X post',
}: {
  posts: XPost[];
  unplanned: XPost[];
  basePath?: string;
  untitledLabel?: string;
}) {
  return (
    <ContentCalendar posts={posts} unplanned={unplanned} basePath={basePath} untitledLabel={untitledLabel} />
  );
}
