import { sendToExtensionRuntime } from '@/lib/extension-bridge';

function waitForXBridgeAck(timeoutMs: number): Promise<boolean> {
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
      if (data?.source !== 'leadhub-extension' || data.kind !== 'x-send-ack') return;
      finish(data.ok !== false);
    };

    window.addEventListener('message', onMessage);
    const timer = window.setTimeout(() => finish(false), timeoutMs);
    window.postMessage({ source: 'leadhub', kind: 'send-x' }, window.location.origin);
  });
}

/** Trigger immediate X outbox drain in the GrowSeeker Chrome extension. */
export async function flushXOutbox(timeoutMs = 2500): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const runtime = await sendToExtensionRuntime({ kind: 'flush-x-outbox' });
  if (runtime.ok) return true;
  return waitForXBridgeAck(timeoutMs);
}
