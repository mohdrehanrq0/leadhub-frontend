'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Content Projects are folded into Research Studio — single flow. */
export default function ContentProjectsRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/dashboard/content/research');
  }, [router]);
  return <div className="p-6 text-sm text-zinc-500">Redirecting to Research Studio…</div>;
}
