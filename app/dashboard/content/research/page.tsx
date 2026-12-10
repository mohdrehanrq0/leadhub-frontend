'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconPlus } from '@tabler/icons-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnPrimary } from '@/components/ui/styles';
import { listResearchProjects, type ResearchProject } from '@/lib/content-research';
import { CONTENT_RESEARCH_UI } from '@/lib/features';

export default function ResearchStudioPage() {
  const [projects, setProjects] = useState<ResearchProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!CONTENT_RESEARCH_UI) return;
    listResearchProjects()
      .then(setProjects)
      .catch((err) => toast.error(err?.response?.data?.message || 'Failed to load research projects'))
      .finally(() => setLoading(false));
  }, []);

  if (!CONTENT_RESEARCH_UI) {
    return <div className="p-6 text-sm text-zinc-500">Content Research Studio is parked.</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Content Research Studio"
        description="Study a niche with reference creators, then attach research to Content Projects."
        actions={
          <Link href="/dashboard/content/research/new" className={btnPrimary}>
            <IconPlus size={16} /> Create Research Project
          </Link>
        }
      />

      {loading ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center">
          <p className="text-lg font-medium">No research projects yet</p>
          <p className="mt-2 text-sm text-zinc-500">
            Create a niche workspace, add 5+ creators, and collect permitted posts.
          </p>
          <Link href="/dashboard/content/research/new" className={`${btnPrimary} mt-4 inline-flex`}>
            Create Research Project
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard/content/research/${p.id}`}
              className="rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-400"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-zinc-900">{p.name}</h2>
                  <p className="mt-1 text-sm text-zinc-500">{p.niche}</p>
                </div>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                  {p.readinessState}
                </span>
              </div>
              <p className="mt-3 text-xs text-zinc-500">
                Status {p.status}
                {p.lastSuccessfulSyncAt
                  ? ` · Last sync ${new Date(p.lastSuccessfulSyncAt).toLocaleString()}`
                  : ' · No successful sync yet'}
              </p>
            </Link>
          ))}
        </div>
      )}

      <div className="pt-2">
        <Link href="/dashboard/content/projects" className="text-sm text-zinc-700 underline">
          Open Content Projects →
        </Link>
      </div>
    </div>
  );
}
