import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Puzzle } from 'lucide-react';
import api from '@/lib/api';
import { chromeStoreUrl, hasConnectedExtension } from '@/lib/chrome-extension';

export function ExtensionPrompt({ workspace, userId }: { workspace: string; userId: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [disconnected, setDisconnected] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const key = 'gs:extension-prompt:' + userId + ':' + workspace;

  function dismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(key, 'later');
    } catch {
      // The in-memory dismissal still works with storage disabled.
    }
  }

  useEffect(() => {
    if (dismissed) return;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      // Storage may be disabled.
    }
    let request: AbortController | undefined;
    const check = async () => {
      request?.abort();
      const current = new AbortController();
      request = current;
      try {
        const result = await api.get('/api/extension/tokens', {
          signal: current.signal, timeout: 5000, headers: { 'X-Workspace-ID': workspace },
        });
        const tokens = result.data?.data;
        if (!current.signal.aborted && Array.isArray(tokens)) {
          setDisconnected(!hasConnectedExtension(tokens));
        }
      } catch {
        // Unknown status isn't evidence of a missing connection. Retry on focus.
      }
    };
    void check();
    window.addEventListener('focus', check);
    return () => {
      request?.abort();
      window.removeEventListener('focus', check);
    };
  }, [dismissed, key, workspace]);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    // A manual token dialog may still be open when an API response arrives.
    const openWhenReady = () => {
      if (!panel.open && !document.querySelector('[aria-modal="true"], dialog[open]')) {
        panel.showModal();
        observer.disconnect();
      }
    };
    const observer = new MutationObserver(openWhenReady);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'aria-modal'] });
    openWhenReady();
    return () => {
      observer.disconnect();
      panel.close();
    };
  }, [disconnected, dismissed]);

  if (!disconnected || dismissed) return null;
  return (
    <dialog ref={dialog} onCancel={dismiss} aria-labelledby="gs-extension-title"
      aria-describedby="gs-extension-description"
      className="m-auto w-[92vw] max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50">
      <Puzzle aria-hidden className="mb-4 size-11 rounded-xl bg-blue-50 p-2 text-blue-700" />
      <h2 id="gs-extension-title" className="text-xl font-bold">Connect GrowSeeker to Chrome</h2>
      <p id="gs-extension-description" className="mt-2 text-sm leading-6 text-slate-600">
        Save LinkedIn prospects and sync replies. Install the extension in Chrome, then return to
        GrowSeeker and select Connect extension in Settings.
      </p>
      <a href={chromeStoreUrl} target="_blank" rel="noopener noreferrer"
        className="mt-5 block rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-blue-700">
        Add to Chrome ↗
      </a>
      <Link href="/dashboard/settings/extension#connect-extension" onClick={dismiss}
        className="mt-2 block rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-blue-700">
        Already installed? Open connection settings
      </Link>
      <button type="button" onClick={dismiss} className="mt-2 w-full py-2 text-sm text-slate-600 hover:underline">
        Remind me later
      </button>
    </dialog>
  );
}
