import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  Clock3,
  FileText,
  Inbox,
  Layers,
  Lightbulb,
  MessageCircle,
  MousePointer2,
  Search,
  Send,
  Sparkles,
  UserPlus,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { IconBrandLinkedinFilled, IconBrandX } from '@tabler/icons-react';
import s from './ProductViews.module.css';

export const people = ['Maya Shah', 'Daniel Brooks', 'Julia Chen', 'Evan Miller'];
export function Avatar({ id = 0 }: { id?: number }) {
  return (
    <span
      className={s.face}
      style={{ backgroundPosition: (id % 2 ? '100%' : '0') + ' ' + (id > 1 ? '100%' : '0') }}
    />
  );
}
function AnimatedStat({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !visible || reduced) return;
    const motion = animate(0, parseInt(value, 10), {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (n) => {
        el.textContent = Math.round(n) + (value.endsWith('%') ? '%' : '');
      },
    });
    return () => {
      motion.stop();
      el.textContent = value;
    };
  }, [value, visible, reduced]);
  return <strong ref={ref}>{value}</strong>;
}
function Stat({
  name,
  value,
  icon: Icon,
  color,
}: {
  name: string;
  value: string;
  icon: LucideIcon;
  color: string;
}) {
  return (
    <div className={s.stat} style={{ '--tone': color } as React.CSSProperties}>
      <span>
        <i>
          <Icon />
        </i>
        {name}
      </span>
      <AnimatedStat value={value} />
    </div>
  );
}
const charts = [
  'M0 137 Q32 130 47 111 T94 107 T144 101 T187 87 T235 86 T283 64 T330 56 T374 59 T422 39 T470 42 T520 33 T565 22 T608 24 T650 12',
  'M0 130 Q21 105 54 120 T117 114 T180 87 T240 88 T308 72 T371 70 T448 49 T513 39 T594 29 T650 17',
];
export function Analytics() {
  const [week, range] = useState(false);
  const id = week ? 'week' : 'month';
  return (
    <div className={s.layout}>
      <div className={s.row}>
        <strong className={s.title}>Campaign overview</strong>
        <button className={s.option} onClick={() => range(!week)}>
          Last {week ? 7 : 30} days <ChevronDown />
        </button>
      </div>
      <div className={s.stats}>
        <Stat name="Prospects" value={week ? '32' : '104'} icon={Users} color="#255ffe" />
        <Stat name="Connected" value={week ? '28' : '103'} icon={UserPlus} color="#8050eb" />
        <Stat name="Replies" value={week ? '8' : '24'} icon={Inbox} color="#039e77" />
        <Stat name="Reply rate" value={week ? '25%' : '23%'} icon={MessageCircle} color="#ee8917" />
      </div>
      <div className={s.chart}>
        <div className={s.row}>
          <b>Campaign activity</b>
          <small>● &nbsp; Connections</small>
        </div>
        <svg
          key={id}
          viewBox="0 0 650 160"
          preserveAspectRatio="none"
          role="img"
          aria-label="Illustrative growth in connections over time"
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#3885ff" stopOpacity=".31" />
              <stop offset="1" stopColor="#3c8aff" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[10, 55, 100, 145].map((n) => (
            <path key={n} d={'M0 ' + n + 'h650'} stroke="#dfe7f3" strokeDasharray="4 5" />
          ))}
          <path d={charts[+week] + 'V160H0Z'} fill={'url(#' + id + ')'} />
          <path d={charts[+week]} fill="none" stroke="#246bff" strokeWidth="3.5" />
        </svg>
        <div className={s.axis}>
          {(week
            ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            : ['Nov 1', 'Nov 6', 'Nov 11', 'Nov 16', 'Nov 21', 'Nov 26', 'Nov 30']
          ).map((v) => (
            <span key={v}>{v}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
export function Prospects() {
  return (
    <div className={s.layout}>
      <div className={s.row}>
        <strong className={s.title}>LinkedIn connections</strong>
        <span className={s.tag}>
          <CheckCheck /> Synced
        </span>
      </div>
      <div className={s.search}>
        <Search /> <span>Founder</span>
      </div>
      {people.map((name, i) => (
        <div key={name} className={s.person}>
          <i className={s.tick} style={{ animationDelay: i * 0.22 + 0.55 + 's' }}>
            <Check />
          </i>
          <Avatar id={i} />
          <div>
            <b>{name}</b>
            <small>Founder · {['Orbit', 'Everhill', 'Paperstack', 'Northline'][i]}</small>
          </div>
          <span className={s.tag}>
            <BadgeCheck /> Connected
          </span>
        </div>
      ))}
    </div>
  );
}
export function Sequence() {
  const steps: [LucideIcon, string, string][] = [
    [UserPlus, 'Send invitation', 'Wait for a connection'],
    [
      Send,
      'Send message',
      'Hi Maya, I spotted a shortcut in your signup flow. Want a quick walkthrough?',
    ],
    [Clock3, 'Wait 2 days', 'Follow up only if there’s no reply'],
    [MessageCircle, 'Reply received', 'Follow-up stopped'],
  ];
  return (
    <div className={s.layout}>
      <div className={s.row}>
        <strong className={s.title}>SaaS founders</strong>
        <span className={s.tag}>● Active</span>
      </div>
      {steps.map(([Step, title, sub], i) => {
        return (
          <div key={i} className={s.step} style={{ animationDelay: i * 0.28 + 's' }}>
            <i>
              <Step />
            </i>
            <div>
              <b>{title}</b>
              <small>{sub}</small>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export function Conversation() {
  const [sent, send] = useState(false);
  return (
    <div className={s.layout}>
      <div className={s.person}>
        <Avatar />
        <div>
          <b>Maya Shah</b>
          <small>Founder · Orbit</small>
        </div>
        <span className={s.tag}>SaaS founders</span>
      </div>
      <div className={s.bubble}>
        Hi Maya, I spotted a shortcut in your signup flow. Want a quick walkthrough?
      </div>
      <div className={s.incoming}>Yes, please! Could you send it over today?</div>
      {sent && <div className={s.bubble}>Sure, I’ll send it this afternoon.</div>}
      <div className={s.reply}>
        {sent ? 'Sample reply sent' : 'Sure, I’ll send it this afternoon.'}
        <button onClick={() => send(!sent)}>
          {sent ? 'Reset' : 'Send reply'}
          <Send />
        </button>
      </div>
    </div>
  );
}
const findings = [
  [
    ['Maya Shah', 'Orbit · 63 posts'],
    ['Daniel Brooks', 'Everhill · 48 posts'],
    ['Julia Chen', 'Paperstack · 92 posts'],
  ],
  [
    ['Personal opening', '6 creators · 84 posts'],
    ['Teach a method', '5 creators · 37 posts'],
    ['Product teardown', '3 creators · 11 posts'],
  ],
  [
    ['Retention', 'What keeps a new user coming back after day one?'],
    ['Web design', 'Show one signup step you could remove.'],
  ],
  [
    ['First-week retention', '12 selected posts · 4 creators'],
    ['Research notes', 'Topics, examples and source links for your AI assistant.'],
  ],
];
export function Research() {
  const [tab, select] = useState(2);
  return (
    <div className={s.layout}>
      <strong className={s.title}>Research Studio</strong>
      <div className={s.pills}>
        {['Creators', 'Patterns', 'Opportunities', 'Content Pack'].map((name, i) => (
          <button key={name} aria-pressed={i === tab} onClick={() => select(i)}>
            {name}
          </button>
        ))}
      </div>
      <div key={tab}>
        {findings[tab].map(([name, sub], i) => (
          <div key={name} className={s.finding}>
            {tab === 0 ? (
              <Avatar id={i} />
            ) : tab === 1 ? (
              <Layers />
            ) : tab === 2 ? (
              <Lightbulb />
            ) : (
              <FileText />
            )}
            <div>
              <b>{name}</b>
              <small>{sub}</small>
            </div>
          </div>
        ))}
      </div>
      <span className={s.note}>
        <Sparkles />{' '}
        {
          [
            'Creator watchlist',
            'Matches across creators',
            'Topics you haven’t covered',
            'Ready for ChatGPT or Claude',
          ][tab]
        }
      </span>
    </div>
  );
}
export function Calendar() {
  const [x, switchTo] = useState(false);
  return (
    <div className={s.layout}>
      <div className={s.row}>
        <strong className={s.title}>Content calendar</strong>
        <div className={s.pills}>
          <button aria-label="LinkedIn calendar" aria-pressed={!x} onClick={() => switchTo(false)}>
            <IconBrandLinkedinFilled />
          </button>
          <button aria-label="X calendar" aria-pressed={x} onClick={() => switchTo(true)}>
            <IconBrandX />
          </button>
        </div>
      </div>
      <div key={String(x)}>
        {(x
          ? ['Thread · Signup friction', 'Quote · First impressions', 'Post · A better first week']
          : ['Post · A shorter signup', 'Article · The first week', 'Post · Retention checklist']
        ).map((name, i) => (
          <div className={s.finding} key={name} style={{ animationDelay: i * 0.24 + 's' }}>
            <i>
              <CalendarDays />
            </i>
            <div>
              <b>{name}</b>
              <small>{['Mon, 9 AM', 'Wed, 2 PM', 'Fri, 10 AM'][i]}</small>
            </div>
            <span className={s.tag}>{i ? 'Scheduled' : 'Published'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
export const previews = [
  { name: 'Campaigns', icon: Send, View: Analytics },
  { name: 'Prospect lists', icon: Users, View: Prospects },
  { name: 'Sequence', icon: Zap, View: Sequence },
  { name: 'Inbox', icon: Inbox, View: Conversation },
  { name: 'Research Studio', icon: Layers, View: Research },
  { name: 'Publishing', icon: CalendarDays, View: Calendar },
];
export function ProductFrame({ index }: { index: number }) {
  const View = previews[index].View;
  return (
    <div key={index} className={s.hero}>
      <View />
      {index === 1 && <MousePointer2 className={s.cursor} />}
    </div>
  );
}
export function ReplyAlert() {
  return (
    <span className={s.alert}>
      <Avatar />
      <span>
        <b>
          New reply <ArrowUpRight />
        </b>
        <small>Maya Shah · LinkedIn</small>
      </span>
    </span>
  );
}
