import { sendToExtensionRuntime } from '@/lib/extension-bridge';

function waitForResearchBridgeAck(timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timer);
      resolve(ok);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      const data = event.data as { source?: string; kind?: string; ok?: boolean } | null;
      if (data?.source !== 'leadhub-extension' || data.kind !== 'research-send-ack') return;
      finish(data.ok !== false);
    };

    window.addEventListener('message', onMessage);
    const timer = window.setTimeout(() => finish(false), timeoutMs);
    window.postMessage({ source: 'leadhub', kind: 'send-research' }, window.location.origin);
  });
}

/** Ask the extension to drain Research Studio LinkedIn/X scrape jobs immediately. */
export async function flushResearchOutbox(timeoutMs = 2500): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const runtime = await sendToExtensionRuntime({ kind: 'flush-research-outbox' });
  if (runtime.ok) return true;

  return waitForResearchBridgeAck(timeoutMs);
}
