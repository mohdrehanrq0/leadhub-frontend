'use client';

import { Suspense } from 'react';
import { XPostEditor } from '@/components/x-content/XPostEditor';

export default function NewXPostPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading X composer…</div>}>
      <XPostEditor />
    </Suspense>
  );
}
