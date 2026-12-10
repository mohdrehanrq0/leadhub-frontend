'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { btnPrimary } from '@/components/ui/styles';
import { createResearchProject } from '@/lib/content-research';

export default function NewResearchProjectPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    niche: '',
    targetAudience: '',
    description: '',
    topicsInclude: '',
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const project = await createResearchProject({
        name: form.name,
        niche: form.niche,
        targetAudience: form.targetAudience,
        description: form.description || undefined,
        topicsInclude: form.topicsInclude
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      toast.success('Research project created');
      router.push(`/dashboard/content/research/${project.id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Create failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <PageHeader
        title="New Research Project"
        description="Define the niche first. Watchlist and collection come next."
      />
      <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
        {(
          [
            ['name', 'Project name', 'B2B SaaS Outbound Research'],
            ['niche', 'Niche / industry', 'B2B SaaS outbound'],
            ['targetAudience', 'Target audience', 'Founders, SDR leaders'],
            ['description', 'Description', 'Optional'],
            ['topicsInclude', 'Topics to track (comma-separated)', 'cold email, deliverability'],
          ] as const
        ).map(([key, label, placeholder]) => (
          <label key={key} className="block text-sm">
            <span className="mb-1 block font-medium text-zinc-800">{label}</span>
            <input
              className="w-full rounded-lg border border-zinc-300 px-3 py-2"
              placeholder={placeholder}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              required={key !== 'description' && key !== 'topicsInclude'}
            />
          </label>
        ))}
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? 'Creating…' : 'Create project'}
        </button>
      </form>
    </div>
  );
}
