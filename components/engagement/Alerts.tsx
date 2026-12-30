'use client';
import { CONTENT_UI } from '@/lib/features';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { base, inbox, type State } from './data';
import api from '@/lib/api';
export function EngagementAlerts() {
  const router = useRouter();
  const { activeWorkspaceId, user } = useAuth();
  useEffect(() => {
    if (!CONTENT_UI || !activeWorkspaceId || !user) return;
    let live = true;
    async function poll() {
      if (document.hidden) return;
      try {
        const { settings, stats, error }: State = (await api.get(base + '/summary')).data.data;
        if (!live || !settings.notify) return;
        const key = 'engagement:' + activeWorkspaceId + ':' + user?.id;
        const count = stats.pending + stats.failed;
        const signature = JSON.stringify([count, error]);
        if (localStorage.getItem(key) !== signature && (count || error))
          toast(error || count + ' engagement replies need attention', {
            action: { label: 'Review', onClick: () => router.push(inbox) },
          });
        localStorage.setItem(key, signature);
      } catch {}
    }
    void poll();
    const timer = setInterval(poll, 90000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [activeWorkspaceId, user, router]);
  return null;
}
