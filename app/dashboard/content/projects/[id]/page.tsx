'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Content Projects folded into Research Studio Connect flow. */
export default function ContentProjectRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/dashboard/content/research');
  }, [router]);
  return <div className="p-6 text-sm text-zinc-500">Opening Research Studio…</div>;
}
