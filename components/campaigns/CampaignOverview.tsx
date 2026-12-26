'use client';

import { useState } from 'react';
import {
  IconArrowUpRight,
  IconCircleCheck,
  IconClock,
  IconAlertCircle,
  IconMessage,
  IconUsers,
  IconSend,
  IconUserMinus,
} from '@tabler/icons-react';
import type { CampaignAnalytics } from '@/lib/campaigns';

type Props = {
  data: CampaignAnalytics;
  direct: boolean;
  sent: number;
  queued: number;
  onLeads: (status: string) => void;
  onActivity: () => void;
};

export function CampaignOverview({ data, direct, sent, queued, onLeads, onActivity }: Props) {
  const [range, setRange] = useState(14);
  const [selected, setSelected] = useState('');
  const history = range ? data.history.slice(-range) : data.history;
  const peak = Math.max(1, ...history.map((p) => p.actions));
  const point = history.find((p) => p.date === selected) ?? history[history.length - 1];
  const metrics = [
    ...(direct
      ? [
          { label: 'Enrolled', value: data.total, icon: IconUsers, filter: 'all' },
          { label: 'Sent', value: sent, icon: IconSend, filter: '' },
          { label: 'Queued', value: queued, icon: IconClock, filter: 'queued' },
        ]
      : [
          { label: 'Connected', value: data.accepted, icon: IconUsers, filter: '' },
          { label: 'Waiting', value: data.waiting, icon: IconClock, filter: 'waiting' },
          { label: 'Dropped', value: data.dropped, icon: IconUserMinus, filter: 'dropped' },
        ]),
    { label: 'Completed', value: data.completed, icon: IconCircleCheck, filter: 'completed' },
    { label: 'Replied', value: data.replied, icon: IconMessage, filter: 'replied' },
    { label: 'Failed', value: data.failed, icon: IconAlertCircle, filter: 'failed' },
  ];
  return (
    <div className="space-y-4">
      <section className="grid gap-5 rounded-2xl bg-gradient-to-br from-[#101e40] via-[#163572] to-blue-600 p-6 text-white shadow-sm sm:grid-cols-[1.6fr_1fr] sm:gap-10">
        <div>
          <h2 className="text-sm font-medium text-blue-100">Sequence completion</h2>
          <p className="mt-1 text-4xl font-semibold tracking-tight">
            {data.total ? Math.floor((data.completed / data.total) * 1000) / 10 + '%' : '—'}
          </p>
          <div className="my-3 h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-sky-300 transition-all"
              style={{ width: (data.total ? (data.completed / data.total) * 100 : 0) + '%' }}
            />
          </div>
          <button type="button" onClick={() => onLeads('all')} className="text-left text-sm hover:underline">
            {data.completed} of {data.total} leads completed · View leads →
          </button>
        </div>
        <div className="border-white/20 sm:border-l sm:pl-7">
          <h2 className="text-sm font-medium text-blue-100">Reply rate</h2>
          <p className="mt-1 text-4xl font-semibold tracking-tight">
            {data.total ? data.repliedPct + '%' : '—'}
          </p>
          <p className="mt-2 text-xs text-blue-100">Across all enrolled leads</p>
          <button type="button" className="mt-2 text-sm hover:underline" onClick={() => onLeads('replied')}>
            Leads who replied ({data.replied}) →
          </button>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {metrics.map(({ label, value, filter, icon: Icon }) => {
          const body = (
            <>
              <span className="flex items-center justify-between">
                <Icon
                  size={19}
                  className={
                    label === 'Failed' && value
                      ? 'text-rose-600'
                      : label === 'Replied'
                        ? 'text-emerald-600'
                        : 'text-blue-600'
                  }
                />
                {filter && <IconArrowUpRight size={15} className="text-slate-400" />}
              </span>
              <span className="mt-3 block text-xs font-medium text-slate-600">{label}</span>
              <span className="block text-2xl font-semibold tabular-nums text-slate-950">
                {value.toLocaleString()}
              </span>
            </>
          );
          const style = 'rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm';
          return filter ? (
            <button
              key={label}
              type="button"
              onClick={() => onLeads(filter)}
              className={style + ' transition hover:border-blue-400 hover:shadow-md'}
            >
              {body}
            </button>
          ) : (
            <div key={label} className={style}>
              {body}
            </div>
          );
        })}
      </div>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold text-slate-900">Daily activity</h2>
            <p className="text-xs text-slate-500">Recorded events on days with activity</p>
          </div>
          <select
            aria-label="Activity chart range"
            className="rounded-lg border border-slate-200 bg-white p-2 text-sm"
            value={range}
            onChange={(e) => {
              setRange(Number(e.target.value));
              setSelected('');
            }}
          >
            <option value={7}>Last 7 active days</option>
            <option value={14}>Last 14 active days</option>
            <option value={0}>All active days</option>
          </select>
        </div>
        {point ? (
          <>
            <div className="mt-6 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
              <span>{history.reduce((n, row) => n + row.actions, 0)} events shown</span>
              <strong aria-live="polite">
                {point.date} · {point.actions} events
              </strong>
            </div>
            <div className="mt-4 overflow-x-auto">
              <div className="flex gap-2" style={{ minWidth: history.length * 50 }}>
                {history.map((row) => (
                  <button
                    key={row.date}
                    type="button"
                    aria-label={row.date + ' · ' + row.actions + ' events'}
                    aria-pressed={point.date === row.date}
                    onClick={() => setSelected(row.date)}
                    onFocus={() => setSelected(row.date)}
                    className="flex flex-1 flex-col items-center gap-1 rounded-lg text-xs text-slate-600 hover:bg-blue-50 focus-visible:outline-offset-[-2px]"
                  >
                    <span className="flex h-40 w-full max-w-14 items-end justify-center">
                      <span
                        className={
                          'w-4/5 rounded-t-md transition-all ' +
                          (point.date === row.date
                            ? 'bg-blue-600'
                            : 'bg-gradient-to-t from-blue-400 to-blue-200')
                        }
                        style={{ height: (row.actions / peak) * 100 + '%' }}
                      />
                    </span>
                    <span className="font-semibold">{row.actions}</span>
                    <span className="text-[10px]">{row.date.slice(5)}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <p className="py-10 text-center text-sm text-slate-500">
            Campaign events will appear here as they happen.
          </p>
        )}
        <button
          type="button"
          onClick={onActivity}
          className="mt-5 text-sm font-medium text-blue-700 hover:underline"
        >
          Open activity log →
        </button>
      </section>
    </div>
  );
}
