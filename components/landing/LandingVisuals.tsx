'use client';

import { motion, useReducedMotion } from 'framer-motion';

/** Mini UI mock — prospect list */
export function MockProspectList() {
  return (
    <div className="rounded-xl border border-[#d7dbe8] bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold text-[#141b2b]">Q3 SaaS founders</p>
        <span className="rounded-md bg-[#2563EB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
          48 people
        </span>
      </div>
      <ul className="space-y-2">
        {['M. Alvarez · Founder', 'D. Chen · VP Growth', 'R. Patel · Head of Sales'].map((row) => (
          <li
            key={row}
            className="flex items-center gap-2 rounded-lg bg-[#f7f8fc] px-3 py-2 text-xs text-[#434655]"
          >
            <span className="h-6 w-6 shrink-0 rounded-full bg-[#dbe7ff]" />
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Mini UI mock — campaign steps */
export function MockCampaign() {
  const steps = [
    { label: 'Invite sent', status: 'done' },
    { label: 'Waiting for accept', status: 'wait' },
    { label: 'First message', status: 'queue' },
  ] as const;
  return (
    <div className="rounded-xl border border-[#d7dbe8] bg-white p-4 shadow-sm">
      <p className="mb-3 text-xs font-semibold text-[#141b2b]">Invite + message</p>
      <ol className="space-y-2">
        {steps.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-xs text-[#434655]">
            <span
              className={`h-2 w-2 rounded-full ${
                s.status === 'done'
                  ? 'bg-emerald-500'
                  : s.status === 'wait'
                    ? 'bg-amber-400'
                    : 'bg-[#2563EB]/40'
              }`}
            />
            {s.label}
          </li>
        ))}
      </ol>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e8ebf4]">
        <div className="h-full w-2/3 rounded-full bg-[#2563EB]" />
      </div>
    </div>
  );
}

/** Mini UI mock — content / Auto-DM */
export function MockContent() {
  return (
    <div className="rounded-xl border border-[#d7dbe8] bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-semibold text-[#141b2b]">Post draft</p>
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
          Auto-DM on
        </span>
      </div>
      <div className="space-y-1.5 rounded-lg bg-[#f7f8fc] p-3">
        <div className="h-2 w-4/5 rounded-full bg-[#141b2b]/15" />
        <div className="h-2 w-3/5 rounded-full bg-[#141b2b]/10" />
        <div className="h-2 w-2/3 rounded-full bg-[#141b2b]/10" />
      </div>
    </div>
  );
}

/** Mini UI mock — research → content pack */
export function MockResearch() {
  return (
    <div className="rounded-xl border border-[#d7dbe8] bg-white p-4 shadow-sm">
      <p className="mb-3 text-xs font-semibold text-[#141b2b]">Research Studio</p>
      <div className="grid grid-cols-3 gap-2">
        {['12.4k', '8.1k', '6.2k'].map((n) => (
          <div key={n} className="rounded-lg bg-[#f7f8fc] p-2.5">
            <div className="mb-2 h-8 rounded-md bg-[#dbe7ff]" />
            <p className="text-[10px] font-semibold text-[#2563EB]">{n} eng.</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg border border-[#2563EB]/20 bg-[#2563EB]/[0.06] px-3 py-2">
        <p className="text-xs font-semibold text-[#141b2b]">Content Pack ready</p>
        <span className="text-[10px] font-semibold text-[#2563EB]">Download →</span>
      </div>
    </div>
  );
}

/** Animated before → after metric strip */
export function BeforeAfterStrip() {
  const reduce = useReducedMotion();
  const cells = [
    { label: 'Before', value: '12 open tabs', tone: 'warm' as const },
    { label: 'The gap', value: 'No owner', tone: 'muted' as const },
    { label: 'With GrowSeeker', value: 'One workspace', tone: 'blue' as const },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {cells.map((cell, i) => (
        <motion.div
          key={cell.label}
          className={`rounded-2xl border px-4 py-5 text-center ${
            cell.tone === 'blue'
              ? 'border-[#2563EB]/30 bg-[#2563EB]/[0.06]'
              : cell.tone === 'warm'
                ? 'border-[#f5c4b3] bg-[#fff7f5]'
                : 'border-[#e8ebf4] bg-white'
          }`}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08, duration: 0.45 }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737a8c]">
            {cell.label}
          </p>
          <p className="mt-2 text-lg font-semibold text-[#141b2b]">{cell.value}</p>
        </motion.div>
      ))}
    </div>
  );
}

/** Horizontal solution flow infographic */
export function SolutionFlow() {
  const steps = [
    { n: '1', title: 'Capture', sub: 'People → lists' },
    { n: '2', title: 'Outreach', sub: 'Invite + message' },
    { n: '3', title: 'Research', sub: 'Content Pack' },
    { n: '4', title: 'Publish', sub: 'Posts + Auto-DM' },
  ];
  return (
    <div className="relative">
      <div className="pointer-events-none absolute left-[12%] right-[12%] top-7 hidden h-px bg-[#d7dbe8] md:block" />
      <ol className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {steps.map((s) => (
          <li
            key={s.n}
            className="relative flex flex-col items-center rounded-2xl border border-[#d7dbe8] bg-white px-4 py-5 text-center shadow-[0_8px_24px_rgba(20,27,43,0.04)]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB] text-sm font-bold text-white">
              {s.n}
            </span>
            <p className="mt-3 text-sm font-semibold text-[#141b2b]">{s.title}</p>
            <p className="mt-1 text-xs text-[#5b6172]">{s.sub}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Pain card icon blobs */
export function PainGlyph({ variant }: { variant: 'tabs' | 'gap' | 'blank' | 'stack' }) {
  const paths = {
    tabs: (
      <>
        <rect x="4" y="6" width="14" height="10" rx="1.5" className="fill-[#dbe7ff] stroke-[#2563EB]" strokeWidth="1.2" />
        <rect x="8" y="10" width="14" height="10" rx="1.5" className="fill-white stroke-[#93c5fd]" strokeWidth="1.2" />
      </>
    ),
    gap: (
      <>
        <circle cx="9" cy="12" r="5" className="fill-[#fee2e2] stroke-[#f87171]" strokeWidth="1.2" />
        <circle cx="19" cy="12" r="5" className="fill-[#dbe7ff] stroke-[#2563EB]" strokeWidth="1.2" />
        <path d="M14 12h2" className="stroke-[#737a8c]" strokeWidth="1.5" strokeDasharray="2 2" />
      </>
    ),
    blank: (
      <>
        <rect x="5" y="5" width="18" height="14" rx="2" className="fill-[#f7f8fc] stroke-[#c9cedd]" strokeWidth="1.2" />
        <path d="M9 12h10M9 15h6" className="stroke-[#d7dbe8]" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
    stack: (
      <>
        <rect x="6" y="4" width="12" height="8" rx="1" className="fill-[#e8ebf4]" />
        <rect x="8" y="8" width="12" height="8" rx="1" className="fill-[#dbe7ff]" />
        <rect x="10" y="12" width="12" height="8" rx="1" className="fill-white stroke-[#2563EB]" strokeWidth="1.2" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 28 24" className="h-8 w-9" aria-hidden>
      {paths[variant]}
    </svg>
  );
}
