'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import LeadHubBrandLockup from '../components/common/LeadHubBrandLockup';
import { LandingReveal } from '../components/landing/LandingReveal';
import {
  BeforeAfterStrip,
  MockCampaign,
  MockContent,
  MockProspectList,
  MockResearch,
  PainGlyph,
  SolutionFlow,
} from '../components/landing/LandingVisuals';
import { spinnerClass } from '../components/ui/styles';
import { AUTH_SIGNUP_UI } from '../lib/features';
import { LEGAL_NAV, PRO_MONTHLY_INR, PRO_MONTHLY_USD } from '../lib/legal';

const BETA_REQUEST_URL =
  process.env.NEXT_PUBLIC_BETA_REQUEST_URL ?? 'mailto:beta@leadhub.io?subject=LeadHub%20beta%20access';

const PAINS = [
  {
    title: 'Prospects vanish in tabs',
    line: 'Search, comments, network — no list you trust.',
    glyph: 'tabs' as const,
  },
  {
    title: 'Follow-ups die quietly',
    line: 'Invite accepted. First message never sent.',
    glyph: 'gap' as const,
  },
  {
    title: 'Posts start from blank',
    line: 'Great creators in your feed. Empty composer.',
    glyph: 'blank' as const,
  },
  {
    title: 'Tools everywhere',
    line: 'Notes here, draft there, Auto-DM nowhere.',
    glyph: 'stack' as const,
  },
] as const;

const RELIEFS = [
  {
    id: 'prospects',
    pain: 'Tab chaos',
    title: 'Prospect Lists',
    body: 'Capture people into named lists. Sync connections. Enrich within daily caps.',
    mock: 'prospects' as const,
  },
  {
    id: 'campaigns',
    pain: 'Missed follow-ups',
    title: 'Campaigns that finish',
    body: 'Invite + message or 1st-degree sequences — while LinkedIn stays open.',
    mock: 'campaign' as const,
  },
  {
    id: 'research',
    pain: 'Blank drafts',
    title: 'Research → Content Pack',
    body: 'Watch creators, scrape posts, filter by engagement, draft from real signal.',
    mock: 'research' as const,
  },
  {
    id: 'content',
    pain: 'Tool sprawl',
    title: 'Posts + Auto-DM',
    body: 'Draft, schedule, publish through your session. Keyword Auto-DM on comments.',
    mock: 'content' as const,
  },
] as const;

const JOURNEYS = [
  {
    step: '01',
    title: 'Need pipeline?',
    flow: ['Save people', 'Build list', 'Invite + message'],
  },
  {
    step: '02',
    title: 'Need content?',
    flow: ['Research Studio', 'Content Pack', 'Publish'],
  },
  {
    step: '03',
    title: 'Post is working?',
    flow: ['Publish', 'Auto-DM on', 'Keep LinkedIn open'],
  },
] as const;

const WHO = [
  { title: 'Founders', line: 'Live on LinkedIn. Hate the tab circus.' },
  { title: 'Operators', line: 'Invite + message without a full sales stack.' },
  { title: 'Creators', line: 'Research peers before they write.' },
  { title: 'Lean teams', line: 'Outreach + publishing in one session.' },
] as const;

export default function RootIndex() {
  const { user, loading } = useAuth();
  const reduceMotion = useReducedMotion();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#f7f8fc]">
        <div className={spinnerClass} />
      </div>
    );
  }

  const dashboardHref =
    user && !user.emailVerifiedAt
      ? `/verify-email?email=${encodeURIComponent(user.email)}`
      : '/dashboard/prospect-lists';

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-[#f7f8fc] text-[#141b2b]">
      <header className="sticky top-0 z-50 border-b border-[#d7dbe8]/80 bg-[#f7f8fc]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <LeadHubBrandLockup size={34} />
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#5b6172] md:flex">
            <a href="#pain" className="transition-colors hover:text-[#141b2b]">
              The problem
            </a>
            <a href="#relief" className="transition-colors hover:text-[#141b2b]">
              The fix
            </a>
            <a href="#journeys" className="transition-colors hover:text-[#141b2b]">
              Use cases
            </a>
            <a href="#pricing" className="transition-colors hover:text-[#141b2b]">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <Link
                href={dashboardHref}
                className="inline-flex min-h-11 items-center rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,0.22)] transition hover:bg-[#1d4ed8] active:scale-[0.98]"
              >
                Open dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden min-h-11 items-center px-3 text-sm font-medium text-[#5b6172] transition-colors hover:text-[#141b2b] sm:inline-flex"
                >
                  Log in
                </Link>
                <a
                  href={BETA_REQUEST_URL}
                  className="inline-flex min-h-11 items-center rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,0.22)] transition hover:bg-[#1d4ed8] active:scale-[0.98]"
                >
                  Request beta access
                </a>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="relative min-h-[100dvh] overflow-hidden">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#2563EB]/10 blur-3xl" />
            <div className="absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-[#93c5fd]/30 blur-3xl" />
          </div>

          <div className="relative mx-auto grid min-h-[calc(100dvh-4.25rem)] max-w-6xl items-center gap-10 px-6 py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
            <div className="flex flex-col justify-center lg:col-span-5">
              <motion.p
                className="text-[13px] font-semibold tracking-[0.08em] text-[#2563EB]"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 }}
              >
                LeadHub
              </motion.p>

              <motion.h1
                className="mt-5 text-[2rem] font-semibold tracking-tight text-[#141b2b] sm:text-[2.35rem] sm:leading-[1.18] lg:text-[2.5rem] lg:leading-[1.16]"
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12 }}
              >
                You&apos;re losing deals in LinkedIn tabs — not in your CRM.
              </motion.h1>

              <motion.p
                className="mt-5 max-w-[34ch] text-[15px] leading-[1.65] text-[#5b6172]"
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Prospects scatter. Follow-ups slip. Posts start blank. One calm workspace fixes it.
              </motion.p>

              <motion.div
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28 }}
              >
                {user ? (
                  <Link
                    href={dashboardHref}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(37,99,235,0.28)] transition hover:bg-[#1d4ed8] active:scale-[0.98]"
                  >
                    Open dashboard
                  </Link>
                ) : (
                  <a
                    href={BETA_REQUEST_URL}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(37,99,235,0.28)] transition hover:bg-[#1d4ed8] active:scale-[0.98]"
                  >
                    Stop the tab chaos
                  </a>
                )}
                <a
                  href="#pain"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#c9cedd] bg-white/80 px-6 text-sm font-semibold text-[#141b2b] backdrop-blur transition hover:bg-white active:scale-[0.98]"
                >
                  Show me the pain
                </a>
                {!user && AUTH_SIGNUP_UI ? (
                  <Link
                    href="/signup"
                    className="inline-flex min-h-12 items-center rounded-xl px-4 text-sm font-semibold text-[#5b6172] hover:bg-white/70"
                  >
                    Sign up
                  </Link>
                ) : null}
              </motion.div>
            </div>

            <motion.div
              className="relative lg:col-span-7"
              initial={reduceMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.18 }}
            >
              <div className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.14),_transparent_70%)]" />
              <motion.div
                className="relative"
                animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="overflow-hidden rounded-2xl border border-[#d7dbe8] bg-white shadow-[0_24px_64px_rgba(20,27,43,0.1)]">
                  <div className="border-b border-[#e8ebf4] bg-[#fff7f5] px-5 py-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#943700]">
                      A normal LinkedIn growth day
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#141b2b]">
                      Sound familiar? This is the pain LeadHub was built for.
                    </p>
                  </div>

                  <div className="space-y-3 p-5">
                    {[
                      {
                        tag: 'Tabs',
                        title: '12 LinkedIn windows open',
                        detail: 'Search · profile · comments · inbox — none of them a list you trust.',
                      },
                      {
                        tag: 'Outreach',
                        title: 'Invite accepted. No message sent.',
                        detail: 'You meant to follow up yesterday. LinkedIn already moved on.',
                      },
                      {
                        tag: 'Content',
                        title: 'Blank composer. Blank brain.',
                        detail: 'You follow great creators — but research never made it into a draft.',
                      },
                      {
                        tag: 'Tools',
                        title: 'Notes in three places. Post in a fourth.',
                        detail: 'Nothing runs through your real LinkedIn session in one calm hub.',
                      },
                    ].map((item, index) => (
                      <motion.div
                        key={item.title}
                        className="rounded-xl border border-[#e8ebf4] bg-[#f7f8fc] px-4 py-3.5"
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: 0.35 + index * 0.08,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#141b2b]">{item.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#5b6172]">{item.detail}</p>
                          </div>
                          <span className="shrink-0 rounded-md bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#737a8c] ring-1 ring-[#e8ebf4]">
                            {item.tag}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="border-t border-[#e8ebf4] bg-[#2563EB]/[0.04] px-5 py-4">
                    <p className="text-sm font-semibold text-[#141b2b]">
                      LeadHub turns that mess into lists, campaigns, research, and posts —
                      <span className="text-[#2563EB]"> in one place.</span>
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* PAIN — visual grid */}
        <section id="pain" className="border-t border-[#d7dbe8] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <LandingReveal>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#2563EB]">
                Sound familiar?
              </p>
              <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-[#141b2b] sm:text-4xl">
                The problem isn&apos;t LinkedIn. It&apos;s the chaos around it.
              </h2>
            </LandingReveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PAINS.map((pain, index) => (
                <LandingReveal key={pain.title} delay={index * 0.06}>
                  <div className="flex h-full flex-col rounded-2xl border border-[#e8ebf4] bg-[#f7f8fc] p-5 transition hover:-translate-y-1 hover:border-[#2563EB]/30 hover:shadow-[0_12px_32px_rgba(37,99,235,0.08)]">
                    <PainGlyph variant={pain.glyph} />
                    <h3 className="mt-4 text-base font-semibold text-[#141b2b]">{pain.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5b6172]">{pain.line}</p>
                  </div>
                </LandingReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Pain → calm metrics (no graphics) */}
        <section className="border-t border-[#d7dbe8] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-6">
            <LandingReveal>
              <p className="text-center text-sm font-semibold uppercase tracking-[0.12em] text-[#2563EB]">
                Pain → calm
              </p>
              <h2 className="mx-auto mt-3 max-w-xl text-center text-2xl font-semibold tracking-tight text-[#141b2b] sm:text-3xl">
                From scattered tabs to one workspace.
              </h2>
              <div className="mx-auto mt-8 max-w-3xl">
                <BeforeAfterStrip />
              </div>
            </LandingReveal>
          </div>
        </section>

        {/* BRIDGE + solution flow */}
        <section className="relative overflow-hidden border-t border-[#d7dbe8] bg-[#141b2b] py-16 text-white sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.35),_transparent_60%)]" />
          <div className="relative mx-auto max-w-6xl px-6">
            <LandingReveal className="text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Not another analytics dashboard.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75">
                LeadHub is the control plane for work you already do — with daily safety caps so the
                account stays yours.
              </p>
            </LandingReveal>
            <LandingReveal delay={0.1} className="mt-12">
              <div className="rounded-2xl border border-white/10 bg-white p-6 text-[#141b2b] sm:p-8">
                <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                  How the chaos ends
                </p>
                <SolutionFlow />
              </div>
            </LandingReveal>
          </div>
        </section>

        {/* RELIEF — pain → solution with visuals */}
        <section id="relief" className="border-t border-[#d7dbe8] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <LandingReveal>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#2563EB]">
                The fix
              </p>
              <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-[#141b2b] sm:text-4xl">
                Each pain gets a clear outcome.
              </h2>
            </LandingReveal>

            <div className="mt-12 space-y-20">
              {RELIEFS.map((item, index) => (
                <LandingReveal key={item.id} delay={0.04}>
                  <div
                    id={item.id}
                    className={`grid items-center gap-8 lg:grid-cols-12 lg:gap-12 ${
                      index % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''
                    }`}
                  >
                    <div className="lg:col-span-5">
                      <p className="inline-flex rounded-full bg-[#fff7f5] px-3 py-1 text-xs font-semibold text-[#943700] ring-1 ring-[#f5c4b3]">
                        Pain: {item.pain}
                      </p>
                      <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#141b2b]">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#5b6172]">{item.body}</p>
                    </div>
                    <div className="lg:col-span-7">
                      <div className="rounded-2xl border border-[#d7dbe8] bg-[linear-gradient(145deg,#eef2ff_0%,#ffffff_50%,#dbe7ff_100%)] p-6 shadow-[0_12px_40px_rgba(20,27,43,0.05)]">
                        {item.mock === 'prospects' ? (
                          <MockProspectList />
                        ) : item.mock === 'campaign' ? (
                          <MockCampaign />
                        ) : item.mock === 'research' ? (
                          <MockResearch />
                        ) : (
                          <MockContent />
                        )}
                      </div>
                    </div>
                  </div>
                </LandingReveal>
              ))}
            </div>
          </div>
        </section>

        {/* JOURNEYS — visual flows */}
        <section id="journeys" className="border-t border-[#d7dbe8] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <LandingReveal>
              <h2 className="text-3xl font-semibold tracking-tight text-[#141b2b] sm:text-4xl">
                Pick today&apos;s problem. Follow the path.
              </h2>
            </LandingReveal>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {JOURNEYS.map((journey, index) => (
                <LandingReveal key={journey.step} delay={index * 0.08}>
                  <div className="flex h-full flex-col rounded-2xl border border-[#d7dbe8] bg-[#f7f8fc] p-6 transition hover:-translate-y-1 hover:border-[#2563EB]/35 hover:shadow-[0_16px_40px_rgba(37,99,235,0.08)]">
                    <p className="font-mono text-sm font-medium text-[#2563EB]">{journey.step}</p>
                    <h3 className="mt-2 text-lg font-semibold text-[#141b2b]">{journey.title}</h3>
                    <ol className="mt-5 flex flex-1 flex-col gap-2">
                      {journey.flow.map((node, i) => (
                        <li key={node} className="flex items-center gap-2 text-sm text-[#434655]">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#2563EB] ring-1 ring-[#d7dbe8]">
                            {i + 1}
                          </span>
                          {node}
                          {i < journey.flow.length - 1 ? (
                            <span className="ml-auto text-[#c9cedd]" aria-hidden>
                              →
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                </LandingReveal>
              ))}
            </div>
          </div>
        </section>

        {/* WHO */}
        <section className="border-t border-[#d7dbe8] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <LandingReveal>
              <h2 className="text-3xl font-semibold tracking-tight text-[#141b2b]">
                Built for people who feel this pain
              </h2>
            </LandingReveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WHO.map((persona, index) => (
                <LandingReveal key={persona.title} delay={index * 0.05}>
                  <div className="rounded-2xl border border-[#d7dbe8] bg-white p-5 transition hover:border-[#2563EB]/40">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/10 text-sm font-bold text-[#2563EB]">
                      {persona.title.slice(0, 1)}
                    </div>
                    <p className="text-sm font-semibold text-[#141b2b]">{persona.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5b6172]">{persona.line}</p>
                  </div>
                </LandingReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Trust */}
        <section className="border-t border-[#d7dbe8] bg-[#eef2ff]/60 py-14 sm:py-16">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 lg:flex-row lg:items-center lg:justify-between">
            <LandingReveal className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-[#141b2b] sm:text-3xl">
                Your LinkedIn. Your session. Daily safety caps.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5b6172]">
                Campaigns, scrapes, and publishing run through the Chrome extension while LinkedIn
                stays open — so actions look like you.
              </p>
            </LandingReveal>
            <LandingReveal>
              <a
                href={BETA_REQUEST_URL}
                className="inline-flex min-h-12 items-center rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(37,99,235,0.25)] transition hover:bg-[#1d4ed8] active:scale-[0.98]"
              >
                Request beta access
              </a>
            </LandingReveal>
          </div>
        </section>

        {/* Pricing — compact */}
        <section id="pricing" className="border-t border-[#d7dbe8] bg-white py-14">
          <div className="mx-auto max-w-6xl px-6">
            <LandingReveal>
              <div className="flex flex-col gap-6 rounded-2xl border border-[#d7dbe8] bg-[#f7f8fc] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-[#141b2b]">LeadHub Pro</h2>
                  <p className="mt-1 text-sm text-[#5b6172]">
                    <span className="text-2xl font-semibold text-[#141b2b]">{PRO_MONTHLY_USD}</span>
                    /mo · {PRO_MONTHLY_INR} via Razorpay in India
                  </p>
                  <p className="mt-2 text-xs text-[#737a8c]">
                    Lists · campaigns · research · content — prepaid 30-day access
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/login"
                    className="inline-flex min-h-11 items-center rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
                  >
                    Get Pro
                  </Link>
                  <Link
                    href="/refund-policy"
                    className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-[#5b6172] hover:bg-white"
                  >
                    Refund policy
                  </Link>
                </div>
              </div>
            </LandingReveal>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-[#d7dbe8] py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-6 text-center">
            <LandingReveal>
              <h2 className="text-3xl font-semibold tracking-tight text-[#141b2b] sm:text-4xl">
                Ready to stop managing LinkedIn in your head?
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm text-[#5b6172]">
                Request beta. Keep LinkedIn open. Run prospects, campaigns, research, and publishing
                from one hub.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {user ? (
                  <Link
                    href={dashboardHref}
                    className="inline-flex min-h-12 items-center rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(37,99,235,0.25)] transition hover:bg-[#1d4ed8] active:scale-[0.98]"
                  >
                    Open dashboard
                  </Link>
                ) : (
                  <>
                    <a
                      href={BETA_REQUEST_URL}
                      className="inline-flex min-h-12 items-center rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(37,99,235,0.25)] transition hover:bg-[#1d4ed8] active:scale-[0.98]"
                    >
                      Fix my LinkedIn workflow
                    </a>
                    <Link
                      href="/login"
                      className="inline-flex min-h-12 items-center rounded-xl border border-[#c9cedd] bg-white px-6 text-sm font-semibold text-[#141b2b] hover:bg-[#f7f8fc] active:scale-[0.98]"
                    >
                      Log in
                    </Link>
                  </>
                )}
              </div>
            </LandingReveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#d7dbe8] bg-white/70 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between">
          <LeadHubBrandLockup size={28} />
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#5b6172]">
            {LEGAL_NAV.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-[#141b2b]">
                {item.label}
              </Link>
            ))}
            <a href={BETA_REQUEST_URL} className="font-medium text-[#2563EB] hover:text-[#141b2b]">
              Request access
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
