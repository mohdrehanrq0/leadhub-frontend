import type { AxiosResponse } from 'axios';

/**
 * Trigger a browser download from an axios blob response
 * (CSV / Excel exports). Surfaces JSON error payloads returned as blobs.
 */
export async function downloadExportBlob(
  res: AxiosResponse<Blob>,
  fallbackFilename: string,
): Promise<void> {
  const contentType =
    (res.headers['content-type'] as string | undefined) ?? 'application/octet-stream';

  if (contentType.includes('application/json')) {
    const text = await (res.data as Blob).text();
    try {
      const parsed = JSON.parse(text) as { message?: string };
      throw new Error(parsed.message ?? 'Export failed.');
    } catch (err) {
      if (err instanceof Error && err.message !== 'Export failed.') throw err;
      throw new Error('Export failed.');
    }
  }

  const disposition = (res.headers['content-disposition'] as string | undefined) ?? '';
  const match = /filename="?([^"]+)"?/i.exec(disposition);
  const filename = match?.[1] ?? fallbackFilename;

  const blob = new Blob([res.data], { type: contentType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function exportErrorMessage(err: unknown, fallback = 'Export failed.'): Promise<string> {
  if (typeof err === 'object' && err && 'response' in err) {
    const response = (err as { response?: { data?: unknown } }).response;
    const data = response?.data;
    if (data instanceof Blob) {
      try {
        const text = await data.text();
        const parsed = JSON.parse(text) as { message?: string };
        return parsed.message ?? fallback;
      } catch {
        return fallback;
      }
    }
    if (data && typeof data === 'object' && 'message' in data) {
      return String((data as { message?: string }).message ?? fallback);
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
