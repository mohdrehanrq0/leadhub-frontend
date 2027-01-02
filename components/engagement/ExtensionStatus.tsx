import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Puzzle, ChevronRight } from 'lucide-react';
import { config, every, type State } from './data';

export function ExtensionStatus({ data, settings = false }: { data: State; settings?: boolean }) {
  const p = data.settings;
  const channels = [p.linkedin && 'LinkedIn', p.x && 'X'].filter(Boolean).join(' and ');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const recent = data.extensionSeen && now - Date.parse(data.extensionSeen) < 6 * 60 * 1000;
  const title = p.paused
    ? 'Monitoring paused'
    : !channels
      ? data.xEnabled
        ? 'Choose channels to monitor'
        : 'Monitoring is off'
      : recent
        ? 'Extension connected'
        : 'Waiting for the extension';
  const hint = p.paused
    ? 'Resume monitoring to sync new comments.'
    : !channels
      ? `Enable ${data.xEnabled ? 'LinkedIn or X' : 'LinkedIn'} to start collecting comments.`
      : recent
        ? data.tracking?.enabled
          ? `Checks your ${channels} posts together, more often while they are new.`
          : `Scans each ${channels} post every ${every(p.syncMinutes)}, one at a time, when the extension is free.`
        : 'Open Chrome and connect GrowSeeker to this workspace. Keep ' + channels + ' signed in.';
  const link = settings || (channels && !p.paused) ? '/dashboard/settings/extension' : config;
  if (!settings)
    return (
      <Link
        href={link}
        title={hint}
        className="flex flex-wrap items-center gap-2 text-xs text-slate-600"
      >
        <span
          className={
            'size-2 rounded-full ' +
            (recent && channels && !p.paused ? 'bg-emerald-500' : 'bg-amber-500')
          }
        />
        <b>{title}</b> ·{' '}
        {channels && !p.paused && recent
          ? data.tracking?.enabled
            ? 'Adaptive tracking on'
            : 'Auto-sync every ' + every(p.syncMinutes) + ' when idle'
          : hint}
        {data.lastSync && <span>· Last scan {new Date(data.lastSync).toLocaleString()}</span>}{' '}
        <ChevronRight size={13} />
      </Link>
    );
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
        <Puzzle size={20} />
      </div>
      <div className="min-w-48 flex-1">
        <strong className="flex items-center gap-2">
          <span
            className={
              'size-2 rounded-full ' +
              (recent && channels && !p.paused ? 'bg-emerald-500' : 'bg-amber-400')
            }
          />
          {title}
        </strong>
        <p className="mt-1 text-xs leading-5 text-slate-600">{hint}</p>
        {data.extensionSeen && (
          <p className="text-xs text-slate-500">
            Last check-in · {new Date(data.extensionSeen).toLocaleString()}
          </p>
        )}
      </div>
      <Link href={link} className="flex items-center gap-1 text-sm font-medium text-blue-700">
        {link === config ? 'Manage monitoring' : 'Extension settings'}
        <ChevronRight size={16} />
      </Link>
    </div>
  );
}
