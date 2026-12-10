'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnPrimary } from '@/components/ui/styles';
import {
  addKnowledge,
  draftLinkedIn,
  exportSkill,
  generateSkill,
  getContentProject,
  prepareContext,
  updateContentProject,
  type ContentProject,
} from '@/lib/content-research';

export default function ContentProjectDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const [project, setProject] = useState<ContentProject | null>(null);
  const [topic, setTopic] = useState('outbound sequencing');
  const [note, setNote] = useState({ title: '', bodyText: '' });
  const [contextPreview, setContextPreview] = useState<any>(null);

  const reload = useCallback(async () => {
    setProject(await getContentProject(id));
  }, [id]);

  useEffect(() => {
    reload().catch((err) => toast.error(err?.response?.data?.message || 'Failed to load'));
  }, [reload]);

  if (!project) return <div className="p-6 text-sm text-zinc-500">Loading…</div>;

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title={project.name}
        description="Author profile → knowledge → skill → MCP context → LinkedIn draft"
      />

      <section className="rounded-xl border bg-white p-5 space-y-3">
        <h2 className="font-semibold">Author & voice</h2>
        <input
          className="w-full rounded-lg border px-3 py-2 text-sm"
          placeholder="Author name"
          defaultValue={project.authorName || ''}
          id="authorName"
        />
        <textarea
          className="w-full rounded-lg border px-3 py-2 text-sm"
          placeholder="Positioning"
          defaultValue={(project as any).authorPositioning || ''}
          id="authorPositioning"
          rows={3}
        />
        <button
          className={btnPrimary}
          onClick={async () => {
            const authorName = (document.getElementById('authorName') as HTMLInputElement).value;
            const authorPositioning = (
              document.getElementById('authorPositioning') as HTMLTextAreaElement
            ).value;
            try {
              await updateContentProject(id, { authorName, authorPositioning });
              toast.success('Saved');
              await reload();
            } catch (err: any) {
              toast.error(err?.response?.data?.message || 'Save failed');
            }
          }}
        >
          Save author
        </button>
      </section>

      <section className="rounded-xl border bg-white p-5 space-y-3">
        <h2 className="font-semibold">Knowledge base</h2>
        <ul className="text-sm text-zinc-600">
          {(project.knowledge || []).map((k) => (
            <li key={k.id}>
              {k.title} <span className="text-xs text-zinc-400">({k.sourceType})</span>
            </li>
          ))}
        </ul>
        <input
          className="w-full rounded-lg border px-3 py-2 text-sm"
          placeholder="Note title"
          value={note.title}
          onChange={(e) => setNote((n) => ({ ...n, title: e.target.value }))}
        />
        <textarea
          className="w-full rounded-lg border px-3 py-2 text-sm"
          placeholder="What you uniquely know / proof points"
          value={note.bodyText}
          onChange={(e) => setNote((n) => ({ ...n, bodyText: e.target.value }))}
          rows={4}
        />
        <button
          className={btnPrimary}
          onClick={async () => {
            try {
              await addKnowledge(id, {
                sourceType: 'note',
                title: note.title || 'Untitled note',
                bodyText: note.bodyText,
              });
              setNote({ title: '', bodyText: '' });
              toast.success('Knowledge added');
              await reload();
            } catch (err: any) {
              toast.error(err?.response?.data?.message || 'Failed');
            }
          }}
        >
          Add knowledge note
        </button>
      </section>

      <section className="rounded-xl border bg-white p-5 space-y-3">
        <h2 className="font-semibold">Dynamic skill</h2>
        <p className="text-sm text-zinc-500">
          Current skill version id: {project.currentSkillVersionId || 'none'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            className={btnPrimary}
            onClick={async () => {
              try {
                await generateSkill(id);
                toast.success('Skill generated');
                await reload();
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Failed');
              }
            }}
          >
            Generate skill version
          </button>
          <button
            className="rounded-lg border px-3 py-2 text-sm"
            onClick={async () => {
              try {
                const data = await exportSkill(id);
                const blob = new Blob([JSON.stringify(data, null, 2)], {
                  type: 'application/json',
                });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `${project.slug}-skill-package.json`;
                a.click();
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Export failed');
              }
            }}
          >
            Download skill package
          </button>
        </div>
      </section>

      <section className="rounded-xl border bg-white p-5 space-y-3">
        <h2 className="font-semibold">Create content (vertical slice)</h2>
        <input
          className="w-full rounded-lg border px-3 py-2 text-sm"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Topic"
        />
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-lg border px-3 py-2 text-sm"
            onClick={async () => {
              try {
                const ctx = await prepareContext({
                  content_project_id: id,
                  topic,
                  format: 'linkedin-post',
                  refresh_policy: 'if-stale',
                });
                setContextPreview(ctx);
                toast.success(`Context status: ${ctx.status}`);
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Context failed');
              }
            }}
          >
            Prepare MCP context
          </button>
          <button
            className={btnPrimary}
            onClick={async () => {
              try {
                const data = await draftLinkedIn(id, { topic, format: 'linkedin-post' });
                toast.success('LinkedIn draft created');
                window.location.href = `/dashboard/content/${data.post.id}`;
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Draft failed');
              }
            }}
          >
            Draft LinkedIn post
          </button>
        </div>
        {contextPreview ? (
          <pre className="max-h-80 overflow-auto rounded-lg bg-zinc-50 p-3 text-xs">
            {JSON.stringify(
              {
                status: contextPreview.status,
                sync: contextPreview.sync,
                skill_version: contextPreview.content_project?.skill_version,
                evidence: contextPreview.evidence?.length,
                insights: contextPreview.research_insights?.length,
              },
              null,
              2,
            )}
          </pre>
        ) : null}
      </section>

      <div className="text-sm">
        Linked research:{' '}
        {(project.researchLinks || []).map((l) => (
          <Link
            key={l.research.id}
            className="mr-2 underline"
            href={`/dashboard/content/research/${l.research.id}`}
          >
            {l.research.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
