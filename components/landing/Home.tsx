'use client';

import { chromeStoreUrl } from '@/lib/chrome-extension';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  Puzzle,
  Clock,
  CirclePlay,
  FileText,
  Inbox,
  Layers,
  Menu,
  MessageCircle,
  Pause,
  Play,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import { IconBrandLinkedinFilled, IconBrandX } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { LEGAL_NAV, PRO_MONTHLY_INR, PRO_MONTHLY_USD } from '../../lib/legal';
import { AUTH_SIGNUP_UI } from '../../lib/features';
import { Avatar, previews, ProductFrame, ReplyAlert } from './ProductViews';
import ScreenGallery from './ScreenGallery';
import s from './Landing.module.css';

const steps = [
  {
    label: 'LinkedIn connections',
    icon: Users,
    title: 'Who in your network could use your help?',
    body: 'Filter by role, check available emails and company details, then save the right contacts for your next campaign.',
    group: 'connections',
  },
  {
    label: 'LinkedIn campaigns',
    icon: Send,
    title: 'Follow up without chasing reminders.',
    body: 'Choose what to send after someone connects and how long to wait. When they reply, the follow-up sequence stops.',
    group: 'campaigns',
  },
  {
    label: 'Campaign inbox',
    icon: Inbox,
    title: 'Pick up where you left off.',
    body: 'Read the original outreach alongside each reply. Answer across LinkedIn campaigns without searching through your DMs.',
    group: 'inbox',
  },
  {
    label: 'Research Studio',
    icon: Layers,
    title: 'Find a fresh angle for your next post.',
    body: 'See which topics keep coming up on LinkedIn and X. Compare them with your own posts and take the sources into your next draft.',
    group: 'research',
  },
  {
    label: 'Content calendar',
    icon: CalendarDays,
    title: 'Plan your week in one sitting.',
    body: 'Preview LinkedIn posts, line up X threads and schedule first replies. Check what’s already on the calendar before picking a time.',
    group: 'calendar',
  },
  {
    label: 'Articles',
    icon: FileText,
    title: 'Give your best ideas more room.',
    body: 'Turn a short post into a practical guide. Write in rich text or Markdown, add your cover and schedule the article for LinkedIn or X.',
    group: 'articles',
  },
  {
    label: 'Engagement inbox',
    icon: MessageCircle,
    title: 'Spot a potential client in the comments.',
    body: 'Review questions and suggested replies across your posts. Send a resource by LinkedIn DM when someone comments with your keyword.',
    group: 'engagement',
  },
  {
    label: 'Campaign analytics',
    icon: ChartNoAxesCombined,
    title: 'See where conversations start.',
    body: 'Compare invitations, connections and replies. If people accept but rarely respond, try a more specific opening question next time.',
    group: 'analytics',
  },
  {
    label: 'Chrome extension & MCP',
    icon: Puzzle,
    title: 'Save the good finds while you browse.',
    body: 'Save prospects from LinkedIn with the Chrome extension. Use your research in an MCP-connected assistant without copying between tabs.',
    group: 'extension',
  },
] as const;
const workflows = [
  {
    icon: Search,
    title: 'Who should I contact?',
    body: 'Filter your connections and save the right people to a list.',
    link: 'Build a shortlist',
    step: 0,
  },
  {
    icon: Clock,
    title: 'Who needs a follow-up?',
    body: 'Set the timing once and stop follow-ups when a reply comes in.',
    link: 'Plan outreach',
    step: 1,
  },
  {
    icon: BookOpen,
    title: 'What should I post?',
    body: 'Compare creator posts with yours to find a topic you’ve missed.',
    link: 'Find an idea',
    step: 3,
  },
  {
    icon: MessageCircle,
    title: 'Did I miss a question?',
    body: 'Review new comments across posts and answer in context.',
    link: 'Check comments',
    step: 6,
  },
];
const audiences = [
  [
    'Founders',
    'Stay visible while you build.',
    'Start with a question from a customer. Research it, schedule a post and follow up with people who ask for a closer look.',
    4,
  ],
  [
    'Agencies',
    'Start with the clients you want.',
    'Group prospects by industry, offer a relevant audit and keep replies from each campaign together.',
    1,
  ],
  [
    'Freelancers',
    'Keep leads moving during client work.',
    'Set up introductions and follow-ups before a busy week. Come back to conversations that need your attention.',
    2,
  ],
  [
    'Creators',
    'Find the next useful thing to share.',
    'Compare the topics your peers cover, draft an original take and plan how to share it on LinkedIn and X.',
    3,
  ],
  [
    'Sales teams',
    'Learn from the replies you get.',
    'Check who connected and who replied. Adjust your targeting or first message before the next campaign.',
    7,
  ],
] as const;
const faq = [
  [
    'Do I need to keep Chrome open?',
    'Yes. Install and connect the GrowSeeker extension. Keep Chrome open and stay signed in to the relevant platforms for outreach, scheduled publishing, research and comment sync.',
  ],
  [
    'Can I use GrowSeeker without AI?',
    'Yes. Organize contacts, run campaigns, write posts and reply manually without an AI key. For Gemini reports and AI drafts, add your own Gemini API key in settings. Provider charges may apply.',
  ],
  [
    'Can I review suggested replies?',
    'On Pro, choose approval mode to check a suggested comment reply before it goes out. You can also turn off AI replies and write your own.',
  ],
  [
    'What happens when a prospect replies?',
    'Once GrowSeeker detects a reply, the follow-up sequence stops for that conversation. Reply in LinkedIn or use the campaign inbox on Pro.',
  ],
  [
    'Can I message existing LinkedIn connections?',
    'Yes. Choose first-degree connections from search or your synced lists to skip invitations. The extension settings let you review your daily limits.',
  ],
  [
    'Does every contact include an email?',
    'Contact and company details depend on availability. Filter your list to see which contacts have email addresses.',
  ],
  [
    'Do I need X Premium to publish?',
    'Standard X posts and threads don’t require Premium. Long-form X articles require X Premium. LinkedIn publishing works separately.',
  ],
];
function Brand() {
  return (
    <Link href="/" className={s.brand}>
      <Image alt="" src="/brand/growseeker-logo.svg" width={36} height={36} />
      GrowSeeker
    </Link>
  );
}

let aosReady: Promise<typeof import('aos')> | undefined;
function useScrollAnimation() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    aosReady ??= import('aos').then((module) => {
      module.default.init({ once: true, offset: 60, disableMutationObserver: true });
      return module.default;
    });
    const ready = aosReady;
    void ready.then((module) => module.refreshHard());
    return () => {
      void ready.then((module) => module.refreshHard());
    };
  }, []);
}

function Tour() {
  const ref = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.6 });
  const reduced = useReducedMotion();
  const [active, set] = useState(0);
  const [paused, pause] = useState(false);
  useEffect(() => {
    const tabs = list.current;
    const item = tabs?.children[active];
    if (!tabs || !item || tabs.scrollWidth <= tabs.clientWidth) return;
    const offset = item.getBoundingClientRect().left - tabs.getBoundingClientRect().left;
    tabs.scrollBy({
      left: offset - (tabs.clientWidth - item.clientWidth) / 2,
      behavior: reduced ? 'instant' : 'smooth',
    });
  }, [active, reduced]);
  const playing = visible && !paused && !reduced;
  useEffect(() => {
    if (!playing) return;
    const next = window.setTimeout(
      () => set((i) => (i + 1) % previews.length),
      active === 0 ? 4200 : 2800,
    );
    return () => window.clearTimeout(next);
  }, [playing, active]);
  return (
    <div
      ref={ref}
      id="demo"
      className={s.tour}
      role="region"
      aria-label="Interactive GrowSeeker tour with sample data"
    >
      <div className={s.window} onPointerDown={() => pause(true)} onFocus={() => pause(true)}>
        <div className={s.sidebar}>
          <div className={s.appBrand}>
            <Image src="/brand/growseeker-logo.svg" width={29} height={29} alt="" />
            GrowSeeker
          </div>
          <div className={s.navList} ref={list}>
            {previews.map(({ name, icon: Icon }, i) => (
              <button
                key={name}
                onClick={() => {
                  set(i);
                  pause(true);
                }}
                aria-pressed={i === active}
              >
                <Icon />
                {name}
              </button>
            ))}
          </div>
          <div className={s.demoUser}>
            <Avatar id={3} /> Evan Miller
          </div>
        </div>
        <ProductFrame index={active} />
      </div>
      {active === 0 && <ReplyAlert />}
      <div className={s.controls}>
        <span>Sample workspace</span>
        {previews.map(({ name }, i) => (
          <button
            key={name}
            aria-label={'Show ' + name}
            aria-current={i === active}
            onClick={() => {
              set(i);
              pause(true);
            }}
          >
            <span />
          </button>
        ))}
        {!reduced && (
          <button
            onClick={() => pause(!paused)}
            aria-label={paused ? 'Play preview' : 'Pause preview'}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
      </div>
    </div>
  );
}

function UseCases() {
  const [role, change] = useState(0);
  const [, title, body, index] = audiences[role];
  const reduced = useReducedMotion();
  return (
    <section className={s.use} id="solutions" data-aos="reveal">
      <h2>What are you working on?</h2>
      <div className={s.choices}>
        {audiences.map(([name], i) => (
          <button key={name} aria-pressed={role === i} onClick={() => change(i)}>
            {name}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={role}
          initial={{ opacity: 0, y: reduced ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.18 }}
          className={s.useBody}
        >
          <h3>{title}</h3>
          <p>{body}</p>
          <a href={'#step-' + index}>
            Explore {steps[index].label} <ArrowRight />
          </a>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
export default function Home() {
  const { user } = useAuth();
  const [open, toggle] = useState(false);
  useScrollAnimation();
  const url = user
    ? user.emailVerifiedAt
      ? '/dashboard/prospect-lists'
      : '/verify-email?email=' + encodeURIComponent(user.email)
    : AUTH_SIGNUP_UI
      ? '/signup'
      : (process.env.NEXT_PUBLIC_BETA_REQUEST_URL ??
        'mailto:beta@growseeker.com?subject=GrowSeeker%20beta%20access');
  const action = (
    <a className={s.primary} href={url}>
      {user
        ? user.emailVerifiedAt
          ? 'Open dashboard'
          : 'Verify email'
        : AUTH_SIGNUP_UI
          ? 'Get started'
          : 'Request access'}
      <ArrowRight size={18} />
    </a>
  );
  return (
    <div
      className={s.home}
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false);
      }}
    >
      <header className={s.header}>
        <div className={s.bar}>
          <Brand />
          <nav id="public-nav" data-open={open} onClick={() => toggle(false)}>
            <a href="#demo">Product</a>
            <a href="#workflows">How it works</a>
            <a href="#solutions">Solutions</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <Link href="/blog">Blog</Link>
            {!user && (
              <Link className={s.mobileLogin} href="/login">
                Log in
              </Link>
            )}
          </nav>
          <div className={s.account}>
            {!user && <Link href="/login">Log in</Link>}
            {action}
          </div>
          <button
            aria-label="Toggle navigation"
            className={s.toggle}
            aria-controls="public-nav"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section className={s.hero}>
          <div className={s.pitch}>
            <div className={s.badge}>
              <IconBrandLinkedinFilled color="#0968bf" />
              <IconBrandX /> <span /> Outreach &amp; publishing
            </div>
            <h1>
              Find prospects, publish content,
              <br /> and turn <em>conversations into clients.</em>
            </h1>
            <p>
              Grow your presence on LinkedIn and X, automate LinkedIn outreach, and manage every
              reply from one workspace.
            </p>
            <div className={s.actions}>
              {action}
              <a className={s.secondary} href="#demo">
                <CirclePlay size={19} />
                Explore the product
              </a>
            </div>
            <a href={chromeStoreUrl} target="_blank" rel="noopener noreferrer" className={s.storeLink}>
              <Puzzle size={17} aria-hidden /> Add GrowSeeker to Chrome <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
          <Tour />
        </section>
        <section className={s.problems} id="workflows" data-aos="reveal">
          <h2>Too much to keep in your head?</h2>
          <p>Start with the task that keeps slipping through the cracks.</p>
          <div className={s.tiles}>
            {workflows.map(({ icon: Icon, title, body, link, step }) => (
              <a key={step} href={'#step-' + step}>
                <span>
                  <Icon size={21} />
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
                <strong>
                  {link} <ArrowUpRight size={16} />
                </strong>
              </a>
            ))}
          </div>
        </section>
        <div id="features">
          {steps.map(({ icon: Icon, title, body, label, group }, i) => (
            <section key={label} id={'step-' + i} className={s.feature} data-aos="reveal">
              <div className={s.copy}>
                <span>
                  <Icon />
                  {label}
                </span>
                <h2>{title}</h2>
                <p>{body}</p>
                {group === 'extension' && (
                  <a href={chromeStoreUrl} target="_blank" rel="noopener noreferrer" className={s.storeLink}>
                    Get the Chrome extension <ArrowUpRight size={16} aria-hidden />
                  </a>
                )}
              </div>
              <ScreenGallery group={group} />
            </section>
          ))}
        </div>
        <UseCases />
        <section className={s.plans} id="pricing">
          <h2>Build your audience for free.</h2>
          <p>Publish consistently on LinkedIn and X. Upgrade when you need more campaigns, deeper research or one inbox for prospect replies.</p>
          <div className={s.planGrid}>
            <article>
              <h3>Free</h3>
              <div><strong>₹0</strong> forever</div>
              <p>No payment details required.</p>
              <ul>
                <li>Unlimited prospects, 5 lists and full connection sync</li>
                <li>400 LinkedIn profile email checks a month</li>
                <li>1 active campaign with a single sequence</li>
                <li>50 posts per network each month</li>
                <li>10 LinkedIn articles and 5 X articles a month</li>
                <li>4 research profiles with 10 recent posts each</li>
                <li>10 automatic replies and 50 AI requests a day</li>
                <li>50 MCP tool calls a month</li>
              </ul>
              <a href={url}>{user?'Open dashboard':'Start free'}</a>
            </article>
            <article>
              <h3>Pro</h3>
              <div><strong>{PRO_MONTHLY_INR}</strong> / month in India</div>
              <p>{PRO_MONTHLY_USD} per month internationally</p>
              <ul>
                <li>Unlimited lists, advanced filters and CSV export</li>
                <li>2,000 LinkedIn profile email checks a month</li>
                <li>10 active campaigns and a unified reply inbox</li>
                <li>300 LinkedIn posts and 500 X posts a month</li>
                <li>50 LinkedIn articles and 30 X articles a month</li>
                <li>50 research profiles, Patterns and Opportunities</li>
                <li>Custom reply style, review controls and up to 50 automatic replies a day</li>
                <li>2,000 MCP tool calls a month</li>
              </ul>
              <a href={user?.emailVerifiedAt?'/dashboard/billing':url}>{user?'View Pro in Billing':'Create an account for Pro'}</a>
            </article>
          </div>
          <p>Pro renews monthly through Razorpay in India or Cryptomus internationally. Cancel in Billing anytime. Free accounts are never charged automatically.</p>
          <p>Profile checks find emails only when visible to you. AI features use your Gemini key. Provider charges and platform limits may apply.</p>
        </section>
        <section id="faq" className={s.faq} data-aos="reveal">
          <h2>Before you start</h2>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <ChevronDown />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <section className={s.end} data-aos="reveal">
          <h2>Your next client starts with a conversation.</h2>
          <p>Find the right people, share your expertise and keep the conversation going.</p>
          {action}
        </section>
      </main>
      <footer className={s.footer}>
        <Brand />
        <a href={chromeStoreUrl} target="_blank" rel="noopener noreferrer">Chrome extension ↗</a>
        <Link href="/blog">Blog</Link>
        {LEGAL_NAV.map(({ href, label }) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </footer>
    </div>
  );
}
