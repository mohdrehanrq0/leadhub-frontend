'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { action, choose, enabled, pageView, preference } from '@/lib/posthog';

export function Analytics() {
  const path = usePathname();
  const [state, set] = useState<string | null>('loading');
  useEffect(() => {
    if (!enabled) return;
    const sync = () => {
      set(preference());
      pageView(path);
    };
    sync();
    window.addEventListener('gs-consent', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('gs-consent', sync);
      window.removeEventListener('storage', sync);
    };
  }, [path]);
  useEffect(() => {
    if (path !== '/' || state !== 'yes') return;
    const click = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('a[href="/signup"]'))
        action('signup_cta_clicked');
    };
    document.addEventListener('click', click);
    const el = document.getElementById('pricing');
    const watch =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                action('pricing_viewed');
                watch?.disconnect();
              }
            },
            { threshold: 0.15 },
          );
    if (el) watch?.observe(el);
    return () => {
      document.removeEventListener('click', click);
      watch?.disconnect();
    };
  }, [path, state]);
  if (!enabled || state !== null) return null;
  return (
    <aside
      aria-label="Analytics preferences"
      className="fixed bottom-4 left-4 z-[100] max-w-sm rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-900 shadow-xl max-sm:right-4"
    >
      <strong>Help improve GrowSeeker?</strong>
      <p className="my-2 leading-5">
        Allow PostHog to measure page visits and feature use on this browser. No session recordings or
        message content. Change your choice in{' '}
        <a className="underline" href="/cookies">
          Cookie settings
        </a>
        .
      </p>
      <div className="mt-3 flex gap-3">
        {(['no', 'yes'] as const).map((c) => (
          <button
            key={c}
            className="flex-1 rounded-lg border border-slate-300 p-2 font-medium hover:bg-slate-100"
            onClick={() => choose(c)}
          >
            {c === 'yes' ? 'Allow analytics' : 'Decline'}
          </button>
        ))}
      </div>
    </aside>
  );
}
export function AnalyticsChoice() {
  const [on, set] = useState(false);
  useEffect(() => {
    const sync = () => set(preference() === 'yes');
    sync();
    window.addEventListener('gs-consent', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('gs-consent', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  if (!enabled) return null;
  return (
    <button
      className="mt-3 rounded-lg border border-slate-300 p-3 font-semibold"
      onClick={() => choose(on ? 'no' : 'yes')}
    >
      {on ? 'Turn off analytics' : 'Allow analytics'}
    </button>
  );
}
