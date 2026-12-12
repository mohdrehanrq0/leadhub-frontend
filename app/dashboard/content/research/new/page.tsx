'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Multi-research create removed — one Research Studio per workspace. */
export default function NewResearchRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/dashboard/content/research');
  }, [router]);
  return <div className="p-6 text-sm text-zinc-500">Opening Research Studio…</div>;
}
