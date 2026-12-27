'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Users,
  Send,
  BookOpen,
  FileText,
  Newspaper,
  Menu,
  X,
  MessageCircle,
  UserCheck,
  Clock,
  ChevronRight,
  CirclePlay,
  ListFilter,
  CalendarDays,
} from 'lucide-react';
import { IconBrandX, IconBrandLinkedinFilled } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { LEGAL_NAV, PRO_MONTHLY_INR, PRO_MONTHLY_USD } from '../../lib/legal';
import { AUTH_SIGNUP_UI } from '../../lib/features';
import Journey from './Journey';
import s from './Home.module.css';

const features = [
  {
    icon: Users,
    name: 'LinkedIn contacts',
    title: 'Who did you mean to contact?',
    copy: 'Sync your connections or save people from LinkedIn search. Filter by headline, check available contact details and group people into prospect lists.',
    rows: [
      ['Maya Chen', 'Founder · Northline', 'Connected'],
      ['Arjun Rao', 'CEO · Papertrail', 'Connected'],
      ['Ella Miles', 'Founder · Fieldwork', 'Connected'],
    ],
  },
  {
    icon: Send,
    name: 'Campaigns',
    title: 'They accepted. What happens next?',
    copy: 'Set a personalized message to follow an accepted invite, or reach out to existing connections. Choose how long to wait and only follow up if they haven’t replied.',
    rows: [],
  },
  {
    icon: BookOpen,
    name: 'Research Studio',
    title: 'What’s worth writing about?',
    copy: 'Follow LinkedIn and X creators in a watchlist. Filter posts by engagement and export a Content Pack to ChatGPT or Claude to explore your own angle.',
    rows: [
      ['How we found our first 10 customers', 'LinkedIn', '82 comments'],
      ['Why warm introductions work', 'X', '61 replies'],
      ['Our onboarding checklist', 'LinkedIn', '39 comments'],
    ],
  },
  {
    icon: FileText,
    name: 'LinkedIn posts',
    title: 'Still sending the same link by hand?',
    copy: 'Schedule your post and set a keyword like “guide”. When someone comments, Auto-DM can start a connection request and deliver your resource by message.',
    rows: [
      ['Our onboarding guide', 'Monday · 9 AM', 'Published'],
      ['Behind the launch', 'Tuesday · 11 AM', 'Scheduled'],
      ['A lesson from our first hire', 'Unplanned', 'Draft'],
    ],
  },
  {
    icon: IconBrandX,
    name: 'X posts & threads',
    title: 'A good thread takes time. Give it a slot.',
    copy: 'Draft a thread in order, schedule a quote post or add a first reply. See what’s already planned on your X calendar before you pick a date.',
    rows: [
      ['What changed after 30 demos', 'Thread · 6 posts', 'Scheduled'],
      ['A better discovery question', 'Quote post', 'Draft'],
      ['Our launch in numbers', 'Post + reply', 'Published'],
    ],
  },
  {
    icon: Newspaper,
    name: 'Articles',
    title: 'Too much to fit in a post?',
    copy: 'Write and format a full article, add a cover and schedule it for LinkedIn or X. X articles require an X Premium account.',
    rows: [
      ['A founder’s guide to customer interviews', 'LinkedIn', 'Scheduled'],
      ['Inside our first product launch', 'X Premium', 'Draft'],
      ['The case for shorter demos', 'LinkedIn', 'Published'],
    ],
  },
];

function Brand() {
  return (
    <a href="#" className={s.brand}>
      <Image src="/brand/growseeker-logo.svg" alt="" width={34} height={34} />
      GrowSeeker
    </a>
  );
}

function Analytics() {
  return (
    <>
      <div className={s.top}>
        <strong>Founder outreach</strong>
        <span>● &nbsp;Active</span>
      </div>
      <div className={s.metrics}>
        {['Invites sent', 'Accepted', 'Replies', 'Pending'].map((label, i) => {
          const Icon = [Send, UserCheck, MessageCircle, Clock][i];
          return (
            <div key={label}>
              <Icon size={17} color={['#2563eb', '#079975', '#8557e7', '#ce8019'][i]} />
              {label}
              <b>{[248, 162, 48, 86][i]}</b>
            </div>
          );
        })}
      </div>
      <div className={s.chart}>
        <strong>Daily activity</strong>
        <span>Last 14 days</span>
        <div>
          {[23, 41, 31, 59, 49, 74, 57, 35, 62, 83, 66, 94, 72, 87].map((height, i) => (
            <i key={i} style={{ height: height + '%', animationDelay: i * 35 + 'ms' }} />
          ))}
        </div>
      </div>
    </>
  );
}

function Preview({ active, select }: { active: number; select: (i: number) => void }) {
  const feature = features[active];
  return (
    <section className={s.frame} aria-label="Interactive product preview with sample data">
      <div className={s.screen}>
        <aside>
          <Brand />
          {features.map(({ icon: Icon, name }, i) => (
            <button key={name} aria-pressed={active === i} onClick={() => select(i)}>
              <Icon size={17} />
              {name}
            </button>
          ))}
        </aside>
        <div className={s.panel} key={active} aria-live="polite">
          <div className={s.crumb}>
            {active < 2 ? 'Outreach' : active === 2 ? 'Research' : 'Content'}
            <ChevronRight size={14} />
            {feature.name}
            <small>Sample workspace</small>
          </div>
          {active === 1 ? (
            <Analytics />
          ) : (
            <>
              <div className={s.top}>
                <strong>{feature.name}</strong>
                {active < 3 ? <ListFilter /> : <CalendarDays />}
              </div>
              {feature.rows.map(([title, info, status]) => (
                <div key={title} className={s.row}>
                  <div>
                    <strong>{title}</strong>
                    <br />
                    {info}
                  </div>
                  <span>{status}</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Story() {
  const [reply, setReply] = useState(true);
  const [format, setFormat] = useState(0);
  const formats = [
    {
      label: 'LinkedIn post',
      icon: IconBrandLinkedinFilled,
      date: 'Mon · 9:00 AM',
      title: 'We cut our onboarding call from 45 minutes to 15.',
      body: 'We stopped showing every feature. Instead, we asked one question before the call. “What do you need to get done today?”',
    },
    {
      label: 'X thread',
      icon: IconBrandX,
      date: 'Wed · 4:30 PM',
      title: 'Three changes that shortened our onboarding calls',
      body: '1/ Ask for one goal before the call.\n2/ Walk through a real task together.\n3/ Send a recap they can use tomorrow.',
    },
    {
      label: 'Article',
      icon: Newspaper,
      date: 'Fri · 10:30 AM',
      title: 'Inside our 15-minute onboarding call',
      body: 'A step-by-step guide to the question we send before every call, the live exercise and the follow-up checklist.',
    },
  ];
  const current = formats[format];
  return (
    <>
      <section className={s.story} id="workflows">
        <div className={s.split}>
          <div>
            <strong className={s.kicker}>01 &nbsp; / &nbsp; LinkedIn campaigns</strong>
            <h2>
              She replied.
              <br />
              <em>Now what?</em>
            </h2>
            <p>
              You sent Maya a checklist. Your follow-up is due tomorrow. Set it to send only if she
              hasn’t replied, so a new conversation never starts with an awkward reminder.
            </p>
            <div className={s.options} aria-label="Example reply status">
              {['Maya replied', 'No reply yet'].map((label, i) => (
                <button key={label} aria-pressed={reply === (i === 0)} onClick={() => setReply(i === 0)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={s.sequence} aria-live="polite">
            <div>
              <UserCheck />
              <div>
                <small>MONDAY · CONNECTED</small>Maya accepted your invitation
              </div>
            </div>
            <div>
              <Send />
              <div>
                <small>TUESDAY · MESSAGE SENT</small>“Hi Maya, here’s the onboarding checklist you asked
                for.”
              </div>
            </div>
            <div key={String(reply)}>
              <MessageCircle />
              <div>
                <small>{reply ? 'WEDNESDAY · MAYA REPLIED' : 'WEDNESDAY · WAITING'}</small>
                {reply
                  ? '“Thanks! How do you use this with a new client?”'
                  : 'No new messages from Maya'}
              </div>
            </div>
            <div>
              <Clock />
              <div>
                <small>THURSDAY · IF NO REPLY</small>
                {reply ? 'Follow-up skipped' : 'Follow-up scheduled'}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className={s.split}>
        <div className={s.paper} aria-live="polite">
          <div key={format}>
            <div>
              <current.icon size={25} />
              {current.label}
              <small>{current.date}</small>
            </div>
            <h3>{current.title}</h3>
            <p>{current.body}</p>
            <span>
              <CalendarDays size={16} /> Scheduled
            </span>
          </div>
        </div>
        <div>
          <strong className={s.kicker}>02 &nbsp; / &nbsp; Research & publishing</strong>
          <h2>
            One idea.
            <br />
            <em>Three ways to tell it.</em>
          </h2>
          <p>
            Track creators on LinkedIn and X in Research Studio. Filter by engagement and look for
            questions that keep coming up. Add a lesson from your own work, then write a short post, a
            thread and a deeper article. Give each one a place on the calendar.
          </p>
          <div className={s.options}>
            {formats.map(({ label }, i) => (
              <button key={label} aria-pressed={format === i} onClick={() => setFormat(i)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Ribbons() {
  return (
    <svg className={s.ribbons} viewBox="0 0 1500 550" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="thread">
          <stop stopColor="#4088ff" />
          <stop offset=".28" stopColor="#83d9ff" />
          <stop offset=".7" stopColor="#7b8cff" />
          <stop offset="1" stopColor="#7864ff" />
        </linearGradient>
      </defs>
      {Array.from({ length: 32 }, (_, i) => (
        <path
          key={i}
          d={`M-30 ${85 + i * 8} C230 ${80 + i * 13} 130 ${580 - i * 5} 565 527 S1115 ${520 - i * 8} 1270 ${342 + i * 3} S1410 ${160 + i * 3} 1540 ${135 + i * 7}`}
          stroke="url(#thread)"
          fill="none"
        />
      ))}
    </svg>
  );
}

const playbooks = [
  {
    role: 'Agency owners',
    goal: 'Start a website redesign conversation.',
    pain: 'Your portfolio gets likes, but the people who need a redesign rarely ask for a proposal.',
    steps: [
      [
        'Find the right buyer',
        'Save founders of online stores from LinkedIn search. Group them by what they sell so you can share relevant work.',
      ],
      [
        'Show a fix they can use',
        'Publish a checkout teardown on LinkedIn. Offer a short audit checklist to people who comment “audit”.',
      ],
      [
        'Make the next step easy',
        'Set up keyword delivery, then ask interested founders which part of checkout loses the most buyers.',
      ],
    ],
    message:
      '“Hi Maya, here’s the checkout checklist you asked for. Would a quick walkthrough of the mobile section help?”',
  },
  {
    role: 'Founders',
    goal: 'Learn why prospects hesitate.',
    pain: 'You need customer feedback, but a generic request for a demo gives busy buyers little reason to reply.',
    steps: [
      [
        'Listen before pitching',
        'Track people in your market in Research Studio. Look for recurring questions in their most discussed posts.',
      ],
      [
        'Share a specific lesson',
        'Turn one question into a LinkedIn post and an X thread that show how your team tackled it.',
      ],
      [
        'Invite a conversation',
        'Start a campaign for relevant first-degree connections. Ask about their experience and stop follow-ups when they reply.',
      ],
    ],
    message:
      '“Hi Maya, we’ve been looking at where new users get stuck. Which step takes the most explaining on your onboarding calls?”',
  },
  {
    role: 'Freelancers',
    goal: 'Get back in touch between projects.',
    pain: 'When work gets busy, you lose touch with the people most likely to refer your next client.',
    steps: [
      [
        'Reconnect with past clients',
        'Sync LinkedIn connections and put former clients and collaborators into separate lists.',
      ],
      [
        'Show recent work',
        'Schedule a short case study about a problem your next client might recognize.',
      ],
      [
        'Follow up with context',
        'Share a relevant example with your list. Check replies before deciding who to follow up with personally.',
      ],
    ],
    message:
      '“Hi Maya, I just finished a product launch page and remembered your spring release. Would you like to see the layout we used?”',
  },
];

function Playbooks() {
  const [choice, choose] = useState(0);
  const example = playbooks[choice];
  return (
    <section id="solutions" className={s.guides}>
      <strong className={s.kicker}>Growth playbooks</strong>
      <h2>
        What would you like to <em>achieve?</em>
      </h2>
      <div className={s.options} aria-label="Choose your role">
        {playbooks.map(({ role }, i) => (
          <button key={role} aria-pressed={i === choice} onClick={() => choose(i)}>
            {role}
          </button>
        ))}
      </div>
      <div className={s.guide} key={choice} aria-live="polite">
        <div>
          <h3>{example.goal}</h3>
          <p>{example.pain}</p>
          <blockquote>
            <b>Example LinkedIn message</b>
            {example.message}
          </blockquote>
        </div>
        <ol>
          {example.steps.map(([title, text], i) => (
            <li key={title}>
              <span>{i + 1}</span>
              <div>
                <b>{title}</b>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [active, select] = useState(1);
  const [open, toggle] = useState(false);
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
      {user ? 'Open dashboard' : AUTH_SIGNUP_UI ? 'Get started' : 'Request access'}
      <ArrowRight size={17} />
    </a>
  );
  return (
    <div className={s.home}>
      <header>
        <Brand />
        <nav data-open={open} onClick={() => toggle(false)}>
          <a href="#demo">Product</a>
          <a href="#workflows">How it works</a>
          <a href="#solutions">Solutions</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          {!user && <Link href="/login">Log in</Link>}
        </nav>
        {!user && <Link href="/login">Log in</Link>}
        {action}
        <button aria-label="Toggle navigation" aria-expanded={open} onClick={() => toggle(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <div className={s.intro}>
          <div className={s.hero}>
            <div className={s.pitch}>
              <div className={s.eyebrow}>
                <IconBrandLinkedinFilled size={20} />
                <IconBrandX size={17} /> Outreach &amp; publishing
              </div>
              <h1>
                Turn LinkedIn
                <br />
                connections
                <br />
                <em>into clients.</em>
              </h1>
              <p>
                Find the right prospects, follow up when they don’t reply, and stay visible with
                scheduled posts on LinkedIn and X. Manage it all in GrowSeeker.
              </p>
              <div className={s.actions}>
                {action}
                <a href="#demo">
                  <CirclePlay size={19} />
                  See how it works
                </a>
              </div>
            </div>
            <Journey />
          </div>
        </div>
        <div className={s.tour} id="demo">
          <strong className={s.kicker}>Interactive product tour</strong>
          <h2>
            See what turns outreach <em>into replies.</em>
          </h2>
          <p>Explore a sample workspace. Choose a tool to see how it fits into your day.</p>
          <Preview active={active} select={select} />
          <div className={s.explain} aria-live="polite">
            <div>
              <b>{features[active].name}</b>
              <p>
                {active === 1
                  ? 'Compare invitations, acceptances and replies. If people connect but few reply, try a more specific opening question in your next campaign.'
                  : features[active].copy}
              </p>
            </div>
            <button onClick={() => select((active + 1) % features.length)}>
              Next tool <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <Story />
        <Playbooks />
        <section className={s.features} id="features">
          <h2>
            Explore the tools behind <em>each step.</em>
          </h2>
          {features.map(({ name, icon: Icon, title, copy }, i) => (
            <article key={name}>
              <a href="#demo" onClick={() => select(i)}>
                <Icon size={19} />
                {name}
                <ArrowRight size={16} />
              </a>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </section>
        <section className={s.launch}>
          <strong className={s.kicker}>Getting started</strong>
          <h2>
            From a blank workspace to <em>your first list.</em>
          </h2>
          <div>
            {[
              [
                'Connect Chrome',
                'Install the extension from Settings. Keep the relevant account signed in and the platform open for browser actions.',
              ],
              [
                'Choose a small audience',
                'Start with a group you know, like last month’s event attendees. Give the list a name you’ll recognize later.',
              ],
              [
                'Review your message',
                'Check the names, timing and reply conditions. Pick one useful resource to share with people who asked for it.',
              ],
            ].map(([title, copy], i) => (
              <div key={title}>
                <b>0{i + 1}</b>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
          <p>
            <strong>Before connecting an account</strong> ·{' '}
            <a href="https://www.linkedin.com/help/linkedin/answer/a1341543">
              LinkedIn prohibits extensions that scrape or automate activity
            </a>
            . These features can lead to account restrictions. Daily limits do not change platform rules.
          </p>
        </section>
        <section id="pricing" className={s.price}>
          <div>
            GrowSeeker Pro
            <h2>
              {PRO_MONTHLY_USD} <small>for 30 days</small>
            </h2>
            In India, pay {PRO_MONTHLY_INR} via Razorpay.
          </div>
          <div>
            <p>One prepaid plan for prospect lists, outreach campaigns, research and publishing.</p>
            {action}
          </div>
        </section>
        <section id="faq" className={s.faq}>
          <h2>Before you start</h2>
          {[
            [
              'Do I need to keep Chrome open?',
              'Yes. Connect the GrowSeeker Chrome extension and keep the relevant platform open and signed in for scheduled publishing, outreach and research.',
            ],
            [
              'Can I message people I already know?',
              'Yes. Choose first-degree connections from People Search or your synced lists to skip the invitation. Set daily limits in extension settings.',
            ],
            [
              'Does every contact include an email?',
              'No. GrowSeeker adds available contact and company details as it processes profiles within daily limits. You can filter for contacts with email.',
            ],
            [
              'Can I publish without X Premium?',
              'You can schedule standard X posts and threads. Long-form X articles require Premium. LinkedIn posts and articles work independently.',
            ],
          ].map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
        <section className={s.end}>
          <Ribbons />
          <h2>
            Start your next
            <br />
            <em>client conversation.</em>
          </h2>
          {action}
          <Link href="/contact">
            Talk to us <ArrowRight size={16} />
          </Link>
        </section>
      </main>
      <footer>
        <Brand />
        {LEGAL_NAV.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </footer>
    </div>
  );
}
