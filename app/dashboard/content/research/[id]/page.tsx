'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Per-id research pages folded into the single Research Studio. */
export default function ResearchIdRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/dashboard/content/research');
  }, [router]);
  return <div className="p-6 text-sm text-zinc-500">Opening Research Studio…</div>;
}
