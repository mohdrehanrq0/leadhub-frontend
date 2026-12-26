'use client';

import Link from 'next/link';
import { useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconCalendar, IconList, IconClock } from '@tabler/icons-react';
import type { ContentPost } from '@/lib/content-posts';
import { cn } from '@/lib/utils';

type Entry = Pick<ContentPost, 'id' | 'body' | 'status' | 'publishedAt' | 'scheduledFor' | 'title'> & {
  contentType?: string;
};
type Props = { posts: Entry[]; unplanned: Entry[]; basePath?: string; untitledLabel?: string };

const colors = {
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  scheduled: 'bg-violet-50 text-violet-800 border-violet-200',
  publishing: 'bg-blue-50 text-blue-800 border-blue-200',
  draft: 'bg-slate-50 text-slate-700 border-slate-200',
  ready: 'bg-sky-50 text-sky-800 border-sky-200',
  cancelled: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  failed: 'bg-rose-50 text-rose-800 border-rose-200',
};
function dayKey(date: Date) {
  return date.toDateString();
}
const control =
  'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700';

export function ContentCalendar({
  posts,
  unplanned,
  basePath = '/dashboard/content',
  untitledLabel = 'Untitled post',
}: Props) {
  const [cursor, setCursor] = useState(() => new Date());
  const [agenda, setAgenda] = useState(false);
  const [day, setDay] = useState<number | null>(null);
  const [filter, setFilter] = useState('all');
  const year = cursor.getFullYear(),
    month = cursor.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const title = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const today = dayKey(new Date());
  const items = posts
    .flatMap((post) => {
      const iso = post.publishedAt || post.scheduledFor;
      if (!iso) return [];
      const date = new Date(iso);
      if (date.getMonth() !== month || date.getFullYear() !== year) return [];
      return [{ date, post }];
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const matches = items.filter(({ post }) => filter === 'all' || post.status === filter);
  const byDate = new Map<number, typeof items>();
  for (const item of matches) {
    const d = item.date.getDate();
    const events = byDate.get(d) ?? [];
    events.push(item);
    byDate.set(d, events);
  }
  function navigate(date: Date) {
    setCursor(date);
    setDay(null);
  }
  function name(post: Entry) {
    return post.title?.trim() || post.body.trim() || untitledLabel;
  }
  function time(date: Date) {
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  const list = day === null ? matches : (byDate.get(day) ?? []);
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_260px]">
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <h2 className="text-lg font-semibold tracking-tight text-slate-950" aria-live="polite">
            {title}
          </h2>
          <div className="flex items-center rounded-xl border border-slate-200">
            <button
              type="button"
              className={control}
              aria-label="Previous month"
              onClick={() => navigate(new Date(year, month - 1, 1))}
            >
              <IconChevronLeft size={16} />
            </button>
            <button type="button" className={control} onClick={() => navigate(new Date())}>
              Today
            </button>
            <button
              type="button"
              className={control}
              aria-label="Next month"
              onClick={() => navigate(new Date(year, month + 1, 1))}
            >
              <IconChevronRight size={16} />
            </button>
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1">
            {['Month', 'Agenda'].map((view, i) => (
              <button
                key={view}
                type="button"
                aria-pressed={agenda === !!i}
                onClick={() => {
                  setAgenda(!!i);
                  setDay(null);
                }}
                className={cn(control, agenda === !!i && 'bg-white text-blue-700 shadow-sm')}
              >
                {i ? <IconList size={16} /> : <IconCalendar size={16} />}
                {view}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
          <select
            aria-label="Filter by publishing status"
            className="rounded-lg border border-slate-200 bg-white p-2 text-xs capitalize"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setDay(null);
            }}
          >
            <option value="all">All statuses</option>
            {Object.keys(colors).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {(['published', 'scheduled', 'failed'] as const).map((status) => (
            <span
              key={status}
              className={cn('rounded-md px-2 py-1 text-xs font-medium capitalize', colors[status])}
            >
              {items.filter((i) => i.post.status === status).length} {status}
            </span>
          ))}
          <span className="ml-auto text-xs text-slate-500">Local time</span>
        </div>
        {!agenda ? (
          <div className="grid grid-cols-7 border-t border-slate-100">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label) => (
              <span key={label} className="bg-slate-50 py-2 text-center text-xs font-medium text-slate-500">
                {label}
              </span>
            ))}
            {Array.from({ length: Math.ceil((count + offset) / 7) * 7 }, (_, i) => {
              const d = i - offset + 1;
              if (d < 1 || d > count)
                return <div key={i} className="border-t border-r border-slate-100 bg-slate-50" />;
              const date = new Date(year, month, d);
              const events = byDate.get(d) ?? [];
              const open = () => {
                setDay(d);
                setAgenda(true);
              };
              return (
                <div
                  key={i}
                  className="min-w-0 space-y-1 border-t border-r border-slate-100 p-0.5 last:border-r-0 lg:min-h-28 lg:p-1.5"
                >
                  <button
                    type="button"
                    aria-label={dayKey(date) + ', ' + events.length + ' items'}
                    onClick={open}
                    className="flex min-h-14 w-full flex-col items-center gap-1 rounded-lg text-xs hover:bg-blue-50 lg:min-h-0 lg:items-start"
                  >
                    <span
                      className={cn(
                        'grid size-7 place-items-center rounded-full font-semibold',
                        today === dayKey(date) ? 'bg-blue-600 text-white' : 'text-slate-700',
                      )}
                    >
                      {d}
                    </span>
                    {!!events.length && (
                      <span className="rounded-full bg-blue-100 px-2 font-medium text-blue-800 lg:hidden">
                        {events.length}
                      </span>
                    )}
                  </button>
                  {events.slice(0, 2).map(({ post, date }) => (
                    <Link
                      key={post.id}
                      href={basePath + '/' + post.id}
                      title={time(date) + ' · ' + post.status + ' · ' + name(post)}
                      className={cn(
                        'hidden truncate rounded-md border px-1.5 py-1 text-[11px] font-medium hover:underline lg:block',
                        colors[post.status],
                      )}
                    >
                      {post.contentType === 'thread' ? 'Thread · ' : ''}
                      {name(post)}
                    </Link>
                  ))}
                  {events.length > 2 && (
                    <button
                      type="button"
                      onClick={open}
                      className="hidden px-1 text-xs font-semibold text-blue-700 hover:underline lg:block"
                    >
                      +{events.length - 2} more
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <>
            {day !== null && (
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 text-sm font-semibold">
                {new Date(year, month, day).toLocaleDateString(undefined, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'short',
                })}
                <button type="button" className={control} onClick={() => setDay(null)}>
                  Full month
                </button>
              </div>
            )}
            {!list.length && (
              <p className="border-t border-slate-100 p-8 text-center text-sm text-slate-500">
                No matching content for this {day ? 'day' : 'month'}.
              </p>
            )}
            {list.map(({ post, date }) => (
              <Link
                key={post.id}
                href={basePath + '/' + post.id}
                className="flex flex-wrap items-center gap-3 border-t border-slate-100 p-4 hover:bg-blue-50"
              >
                <time className="w-24 text-sm font-semibold text-slate-900">
                  {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  <span className="block text-xs font-normal text-slate-500">{time(date)}</span>
                </time>
                <span className="min-w-24 flex-1 text-sm font-medium text-slate-800 [overflow-wrap:anywhere]">
                  <span className="block text-xs font-normal text-slate-500 capitalize">
                    {post.contentType}
                  </span>
                  <span className="line-clamp-2">{name(post)}</span>
                </span>
                <span className={cn('rounded-lg px-2 py-1 text-xs capitalize', colors[post.status])}>
                  {post.status}
                </span>
              </Link>
            ))}
          </>
        )}
      </section>
      <aside className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <IconClock size={17} className="text-blue-600" />
          Unscheduled ({unplanned.length})
        </h3>
        <p className="my-3 text-xs text-slate-500">
          {unplanned.length ? 'Open a draft to choose a date.' : 'No drafts waiting for a date.'}
        </p>
        <div className="max-h-[55vh] space-y-2 overflow-y-auto">
          {unplanned.map((p) => (
            <Link
              key={p.id}
              href={basePath + '/' + p.id}
              className="block rounded-xl border border-slate-200 p-3 text-sm hover:border-blue-300"
            >
              <span className="mb-1 block text-xs capitalize text-slate-500">{p.contentType}</span>
              <span className="line-clamp-2 break-words">{name(p)}</span>
            </Link>
          ))}
        </div>
        <Link href={basePath + '?tab=drafts'} className="mt-4 block text-sm font-medium text-blue-700">
          All drafts →
        </Link>
      </aside>
    </div>
  );
}
