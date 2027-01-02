'use client';

import { useState } from 'react';
import { IconDownload, IconX } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { btnPrimary } from '@/components/ui/styles';

type PlatformTab = 'claude' | 'chatgpt';

type Props = {
  open: boolean;
  downloading: boolean;
  onClose: () => void;
  onDownload: () => void | Promise<void>;
};

const CLAUDE_STEPS = [
  {
    title: 'Download the Content Pack',
    body: 'Use Download pack below. You get one ZIP: content skill, your brand files, your top posts, and creator research (full post text included).',
  },
  {
    title: 'Create a Claude Project',
    body: 'In Claude, open Projects → New project. Name it something like “GrowSeeker Content”.',
  },
  {
    title: 'Upload the pack',
    body: 'Unzip locally if needed, then upload the folder contents (or the ZIP if Claude accepts it): SETUP.md, SKILL.md, brand/, performance/, research/, references/, and mcp/.',
  },
  {
    title: 'Paste project instructions',
    body: 'Open SETUP.md and paste the short “Project instructions” block into the Claude Project custom instructions. Do not paste a long constitution — the skill files hold the detail.',
  },
  {
    title: 'Connect GrowSeeker MCP (recommended)',
    body: 'In Claude Connectors, add GrowSeeker MCP and approve your workspace. Live tools beat a stale ZIP for your top posts and “last 7 days” posts.',
  },
  {
    title: 'Generate content',
    body: 'Ask things like “What should I post on LinkedIn from my last 7 days of research?” or “Draft a LinkedIn and X version on [topic].” Claude should first gather your brand files, top posts and research, treat creator posts as research (not copy), and draft only — never publish unless you ask.',
  },
];

const CHATGPT_STEPS = [
  {
    title: 'Download the Content Pack',
    body: 'Use Download pack below. Same ZIP as Claude: skill + brand + top posts + research with full post text.',
  },
  {
    title: 'Create a ChatGPT Project',
    body: 'In ChatGPT, open Projects → New project for your content workflow.',
  },
  {
    title: 'Add files to the project',
    body: 'Upload SETUP.md, SKILL.md, everything under brand/, performance/, research/, references/, and mcp/. Keep creator JSON files attached so the model can cite sources.',
  },
  {
    title: 'Set project instructions',
    body: 'Paste the short instructions from SETUP.md into the project instructions. ChatGPT will load SKILL.md and references when needed.',
  },
  {
    title: 'Connect GrowSeeker MCP if available',
    body: 'If your ChatGPT plan supports custom MCP / connectors, add the GrowSeeker MCP server and approve the workspace. Prefer MCP for fresh posts; otherwise re-download the pack after major scrapes.',
  },
  {
    title: 'Generate content',
    body: 'Prompt with platform + goal, e.g. “Create a LinkedIn post from today’s research for my audience.” Expect business-only angles by default, no copying creators, and drafts you review before posting.',
  },
];

function StepList({ steps }: { steps: Array<{ title: string; body: string }> }) {
  return (
    <ol className="space-y-4">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-700">
            {i + 1}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-900">{step.title}</p>
            <p className="mt-1 text-[13px] leading-5 text-zinc-500">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ContentPackGuideModal({ open, downloading, onClose, onDownload }: Props) {
  const [tab, setTab] = useState<PlatformTab>('claude');

  if (!open) return null;

  const steps = tab === 'claude' ? CLAUDE_STEPS : CHATGPT_STEPS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="content-pack-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !downloading) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4">
          <div>
            <h2
              id="content-pack-guide-title"
              className="text-base font-semibold tracking-tight text-zinc-900"
            >
              Use your Content Pack
            </h2>
            <p className="mt-1 text-sm leading-5 text-zinc-500">
              One ZIP for Claude or ChatGPT: skill + your brand + top posts + creator research. Full post text is
              always included. Pick a platform for setup steps, then download.
            </p>
          </div>
          <button
            type="button"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50"
            aria-label="Close"
            disabled={downloading}
            onClick={onClose}
          >
            <IconX size={18} />
          </button>
        </div>

        <div className="border-b border-zinc-100 px-5 pt-3">
          <div className="flex gap-1" role="tablist" aria-label="AI platform">
            {(
              [
                ['claude', 'Claude'],
                ['chatgpt', 'ChatGPT'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  tab === id
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800',
                )}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <div className="mb-5 rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500">
              What this pack is for
            </p>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-5 text-zinc-600">
              <li>
                <span className="font-medium text-zinc-800">Skill</span> — how to research and write
                original LinkedIn / X content (not copy creators).
              </li>
              <li>
                <span className="font-medium text-zinc-800">Brand</span> — your about-you, products,
                and voice so drafts sound like you.
              </li>
              <li>
                <span className="font-medium text-zinc-800">Top posts</span> — your best-performing
                posts, so drafts build on what already works.
              </li>
              <li>
                <span className="font-medium text-zinc-800">Research</span> — tracked creators and
                eligible posts (full text) as market intelligence.
              </li>
              <li>
                <span className="font-medium text-zinc-800">MCP</span> — optional live GrowSeeker tools
                for last-7-days posts and opportunities.
              </li>
            </ul>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500">
            {tab === 'claude' ? 'Claude setup' : 'ChatGPT setup'}
          </p>
          <StepList steps={steps} />

          <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50/80 px-4 py-3 text-[13px] leading-5 text-amber-950">
            <p className="font-medium">How content gets generated</p>
            <p className="mt-1 text-amber-900/90">
              The model first gathers your brand, top posts and filtered research, then proposes an original angle, and
              returns drafts for LinkedIn and/or X. You review and post yourself. Re-download after
              major scrapes, or use GrowSeeker MCP so research stays fresh without a new ZIP.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-100 px-5 py-4">
          <button
            type="button"
            className="rounded-md px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-50"
            disabled={downloading}
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className={cn(btnPrimary, 'inline-flex items-center gap-2 disabled:opacity-60')}
            disabled={downloading}
            onClick={() => void onDownload()}
          >
            <IconDownload size={16} />
            {downloading ? 'Downloading…' : 'Download pack'}
          </button>
        </div>
      </div>
    </div>
  );
}
