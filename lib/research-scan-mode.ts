import { sendToExtensionRuntime } from '@/lib/extension-bridge';

export type ResearchScanMode = 'silent' | 'assisted';

function waitForBridgeMode(timeoutMs: number): Promise<ResearchScanMode | null> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (mode: ResearchScanMode | null) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timer);
      resolve(mode);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      const data = event.data as {
        source?: string;
        kind?: string;
        result?: { ok?: boolean; mode?: string };
      } | null;
      if (data?.source !== 'leadhub-extension' || data.kind !== 'research-scan-mode') return;
      const mode = data.result?.mode === 'assisted' ? 'assisted' : 'silent';
      finish(data.result?.ok === false ? null : mode);
    };
    window.addEventListener('message', onMessage);
    const timer = window.setTimeout(() => finish(null), timeoutMs);
  });
}

export async function getResearchScanMode(): Promise<ResearchScanMode> {
  if (typeof window === 'undefined') return 'silent';
  const runtime = await sendToExtensionRuntime({ kind: 'get-research-scan-mode' });
  if (runtime.ok) {
    const mode = (runtime.result as { mode?: string } | undefined)?.mode;
    return mode === 'assisted' ? 'assisted' : 'silent';
  }
  const pending = waitForBridgeMode(2000);
  window.postMessage({ source: 'leadhub', kind: 'get-research-scan-mode' }, window.location.origin);
  return (await pending) || 'silent';
}

export async function setResearchScanMode(mode: ResearchScanMode): Promise<ResearchScanMode> {
  if (typeof window === 'undefined') return 'silent';
  const runtime = await sendToExtensionRuntime({ kind: 'set-research-scan-mode', mode });
  if (runtime.ok) {
    const next = (runtime.result as { mode?: string } | undefined)?.mode;
    return next === 'assisted' ? 'assisted' : 'silent';
  }
  const pending = waitForBridgeMode(2000);
  window.postMessage(
    { source: 'leadhub', kind: 'set-research-scan-mode', mode },
    window.location.origin,
  );
  return (await pending) || mode;
}
