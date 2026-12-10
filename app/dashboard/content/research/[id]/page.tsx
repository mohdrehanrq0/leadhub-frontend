'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnPrimary } from '@/components/ui/styles';
import {
  addProfile,
  attestExtensionSync,
  createContentProjectFromResearch,
  exportResearch,
  getResearchProject,
  getSnapshot,
  refreshResearch,
  syncProfile,
  type ResearchProject,
} from '@/lib/content-research';

export default function ResearchProjectDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const [project, setProject] = useState<ResearchProject | null>(null);
  const [snapshot, setSnapshot] = useState<any>(null);
  const [profileForm, setProfileForm] = useState({
    platform: 'linkedin',
    displayName: '',
    profileUrl: '',
    sourceMethod: 'bookmark_only',
    enableTracking: false,
  });

  const reload = useCallback(async () => {
    const data = await getResearchProject(id);
    setProject(data);
    try {
      setSnapshot(await getSnapshot(id));
    } catch {
      setSnapshot(null);
    }
  }, [id]);

  useEffect(() => {
    reload().catch((err) => toast.error(err?.response?.data?.message || 'Failed to load'));
  }, [reload]);

  if (!project) return <div className="p-6 text-sm text-zinc-500">Loading…</div>;

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title={project.name}
        description={`${project.niche} · readiness ${project.readiness?.readinessState || project.readinessState}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              className={btnPrimary}
              onClick={async () => {
                try {
                  await refreshResearch(id, true);
                  toast.success('Refresh enqueued');
                  await reload();
                } catch (err: any) {
                  toast.error(err?.response?.data?.message || 'Refresh failed');
                }
              }}
            >
              Refresh research
            </button>
            <button
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              onClick={async () => {
                try {
                  const cp = await createContentProjectFromResearch(id);
                  toast.success('Content project created');
                  window.location.href = `/dashboard/content/projects/${cp.id}`;
                } catch (err: any) {
                  toast.error(err?.response?.data?.message || 'Failed');
                }
              }}
            >
              Create Content Project
            </button>
            <button
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              onClick={async () => {
                try {
                  const data = await exportResearch(id);
                  const blob = new Blob([JSON.stringify(data, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${project.slug}-export.json`;
                  a.click();
                } catch (err: any) {
                  toast.error(err?.response?.data?.message || 'Export failed');
                }
              }}
            >
              Export
            </button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs uppercase text-zinc-500">Usable profiles</p>
          <p className="mt-1 text-2xl font-semibold">{project.readiness?.usableProfileCount ?? 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs uppercase text-zinc-500">Usable posts</p>
          <p className="mt-1 text-2xl font-semibold">{project.readiness?.usablePostCount ?? 0}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs uppercase text-zinc-500">Ready bar</p>
          <p className="mt-1 text-sm text-zinc-700">
            5 profiles + 100 posts = ready. Exploratory drafts allowed earlier.
          </p>
        </div>
      </div>

      {!project.extensionSyncAttestedAt ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="font-medium text-amber-900">Extension sync attestation required</p>
          <p className="mt-1 text-sm text-amber-800">
            Before collecting LinkedIn/X posts via the LeadHub extension, attest that you will use
            your logged-in session for internal research only.
          </p>
          <button
            className={`${btnPrimary} mt-3`}
            onClick={async () => {
              try {
                await attestExtensionSync(id);
                toast.success('Attested');
                await reload();
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Attestation failed');
              }
            }}
          >
            I attest — enable extension collection
          </button>
        </div>
      ) : (
        <p className="text-sm text-emerald-700">
          Extension sync attested {new Date(project.extensionSyncAttestedAt).toLocaleString()}
        </p>
      )}

      <section className="rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Watchlist</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Watchlist ≠ authorised collection. Bookmark-only never shows a fake last-synced time.
        </p>
        <ul className="mt-4 divide-y">
          {(project.profiles || []).map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium">
                  {p.displayName}{' '}
                  <span className="text-xs font-normal text-zinc-500">({p.platform})</span>
                </p>
                <p className="text-xs text-zinc-500">
                  {p.sourceMethod} · source {p.sourceStatus} · permission {p.permissionStatus}
                  {p.sourceMethod !== 'bookmark_only' && p.lastSuccessfulSyncAt
                    ? ` · synced ${new Date(p.lastSuccessfulSyncAt).toLocaleString()}`
                    : ''}
                </p>
              </div>
              {p.trackingEnabled && p.sourceMethod !== 'bookmark_only' ? (
                <button
                  className="rounded-lg border px-3 py-1.5 text-sm"
                  onClick={async () => {
                    try {
                      await syncProfile(id, p.id);
                      toast.success('Sync queued');
                      await reload();
                    } catch (err: any) {
                      toast.error(err?.response?.data?.message || 'Sync failed');
                    }
                  }}
                >
                  Sync
                </button>
              ) : null}
            </li>
          ))}
        </ul>

        <form
          className="mt-4 grid gap-2 border-t pt-4 md:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await addProfile(id, profileForm);
              toast.success('Profile added');
              setProfileForm((f) => ({ ...f, displayName: '', profileUrl: '' }));
              await reload();
            } catch (err: any) {
              toast.error(err?.response?.data?.message || 'Add failed');
            }
          }}
        >
          <input
            className="rounded-lg border px-3 py-2 text-sm"
            placeholder="Display name"
            value={profileForm.displayName}
            onChange={(e) => setProfileForm((f) => ({ ...f, displayName: e.target.value }))}
            required
          />
          <input
            className="rounded-lg border px-3 py-2 text-sm"
            placeholder="Profile / feed URL"
            value={profileForm.profileUrl}
            onChange={(e) => setProfileForm((f) => ({ ...f, profileUrl: e.target.value }))}
          />
          <select
            className="rounded-lg border px-3 py-2 text-sm"
            value={profileForm.platform}
            onChange={(e) => setProfileForm((f) => ({ ...f, platform: e.target.value }))}
          >
            <option value="linkedin">LinkedIn</option>
            <option value="x">X</option>
            <option value="rss">RSS / blog / newsletter</option>
            <option value="web">Web</option>
          </select>
          <select
            className="rounded-lg border px-3 py-2 text-sm"
            value={profileForm.sourceMethod}
            onChange={(e) =>
              setProfileForm((f) => ({
                ...f,
                sourceMethod: e.target.value,
                enableTracking: e.target.value !== 'bookmark_only',
              }))
            }
          >
            <option value="bookmark_only">Bookmark only</option>
            <option value="extension_user_session">Extension session (LI/X)</option>
            <option value="tinyfish_web">TinyFish (RSS/blog)</option>
            <option value="user_upload">User upload</option>
          </select>
          <button type="submit" className={`${btnPrimary} md:col-span-2`}>
            Add to watchlist
          </button>
        </form>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Intelligence snapshot</h2>
        {!snapshot ? (
          <p className="mt-2 text-sm text-zinc-500">No snapshot yet — sync and analyse first.</p>
        ) : (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-zinc-500">
              data_through {snapshot.dataThrough ? new Date(snapshot.dataThrough).toLocaleString() : 'n/a'}{' '}
              · v{snapshot.version}
            </p>
            <pre className="overflow-auto rounded-lg bg-zinc-50 p-3 text-xs">
              {JSON.stringify(snapshot.topicCategories?.slice?.(0, 8) || [], null, 2)}
            </pre>
            <pre className="whitespace-pre-wrap rounded-lg bg-zinc-50 p-3 text-xs">
              {snapshot.summaryMarkdown}
            </pre>
          </div>
        )}
      </section>

      <Link href="/dashboard/content/research" className="text-sm underline">
        ← All research projects
      </Link>
    </div>
  );
}
