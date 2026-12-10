'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { listContentProjects, type ContentProject } from '@/lib/content-research';

export default function ContentProjectsPage() {
  const [projects, setProjects] = useState<ContentProject[]>([]);

  useEffect(() => {
    listContentProjects()
      .then(setProjects)
      .catch((err) => toast.error(err?.response?.data?.message || 'Failed to load'));
  }, []);

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Content Projects"
        description="Author voice, ICP, knowledge base, and skills — linked to Research Projects."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/dashboard/content/projects/${p.id}`}
            className="rounded-xl border bg-white p-5 hover:border-zinc-400"
          >
            <h2 className="font-semibold">{p.name}</h2>
            <p className="mt-1 text-sm text-zinc-500">{p.authorName || 'No author set'}</p>
          </Link>
        ))}
      </div>
      {projects.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Create one from a Research Project detail page (“Create Content Project”).
        </p>
      ) : null}
    </div>
  );
}
