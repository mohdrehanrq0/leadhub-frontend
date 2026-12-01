'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { statusBadgeClass } from '@/lib/content-posts';
import type { XPost } from '@/lib/x-content';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function XCalendar({
  posts,
  unplanned,
  basePath = '/dashboard/x-content',
  untitledLabel = 'Untitled X post',
}: {
  posts: XPost[];
  unplanned: XPost[];
  basePath?: string;
  untitledLabel?: string;
}) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const byDay = useMemo(() => {
    const map = new Map<string, XPost[]>();
    for (const p of posts) {
      const iso = p.publishedAt || p.scheduledFor;
      if (!iso) continue;
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) continue;
      const k = dayKey(d);
      map.set(k, [...(map.get(k) ?? []), p]);
    }
    return map;
  }, [posts]);

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const arr: Array<Date | null> = [];
    for (let i = 0; i < firstWeekday; i += 1) arr.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) arr.push(new Date(year, month, d));
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [cursor]);

  const monthTitle = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const todayKey = dayKey(new Date());

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_270px]">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">{monthTitle}</h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <IconChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
              }}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <IconChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
          {WEEKDAYS.map((w) => (
            <div key={w} className="bg-slate-50 py-2 text-center text-[11px] font-semibold text-slate-500">
              {w}
            </div>
          ))}
          {cells.map((date, idx) => {
            if (!date) {
              return <div key={`empty-${idx}`} className="min-h-[96px] bg-slate-50/40" />;
            }
            const k = dayKey(date);
            const items = byDay.get(k) ?? [];
            const isToday = k === todayKey;
            return (
              <div key={k} className="min-h-[96px] bg-white p-1.5">
                <div className="mb-1 flex justify-end">
                  <span
                    className={cn(
                      'inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium',
                      isToday ? 'bg-brand-main text-white' : 'text-slate-500',
                    )}
                  >
                    {date.getDate()}
                  </span>
                </div>
                <div className="space-y-1">
                  {items.slice(0, 3).map((post) => (
                    <Link
                      key={post.id}
                      href={`${basePath}/${post.id}`}
                      className={cn(
                        'block truncate rounded px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset',
                        statusBadgeClass(post.status),
                      )}
                      title={post.title || post.body}
                    >
                      {post.contentType === 'thread' ? '🧵 ' : ''}
                      {post.title || post.body || untitledLabel}
                    </Link>
                  ))}
                  {items.length > 3 ? (
                    <div className="px-1 text-[10px] font-medium text-slate-400">
                      +{items.length - 3} more
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-slate-900">Unplanned drafts ({unplanned.length})</h3>
        <p className="mt-0.5 text-xs text-slate-500">Click any draft to add a schedule date.</p>
        <div className="mt-3 space-y-2">
          {unplanned.length === 0 ? (
            <p className="text-xs text-slate-400">All drafts are scheduled.</p>
          ) : (
            unplanned.map((p) => (
              <Link
                key={p.id}
                href={`${basePath}/${p.id}`}
                className="block rounded-lg border border-slate-200 p-2.5 text-xs hover:border-brand-main"
              >
                <div className="truncate font-medium text-slate-800">
                  {p.title || p.body || untitledLabel}
                </div>
                <div className="mt-1 text-[11px] text-slate-400 capitalize">{p.contentType}</div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
