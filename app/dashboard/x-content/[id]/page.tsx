'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { XPostEditor } from '@/components/x-content/XPostEditor';

export default function EditXPostPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading X composer…</div>}>
      <XPostEditor postId={params?.id} />
    </Suspense>
  );
}
