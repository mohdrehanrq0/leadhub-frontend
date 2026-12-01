import api from '@/lib/api';
import type { ContentPostMedia } from '@/lib/content-posts';

export type PresignMediaResponse = {
  id: string;
  kind: ContentPostMedia['kind'];
  name: string;
  mimeType: string;
  sizeBytes: number;
  s3Key: string;
  url: string;
  uploadUrl: string;
  headers: Record<string, string>;
};

const COMPRESSIBLE_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

/**
 * Strip inline base64 dataUrl from media items that already have a hosted URL.
 * Prevents large JSON payloads on POST/PATCH /posts from hitting 413 limits.
 */
export function stripInlineDataUrls(media: ContentPostMedia[]): ContentPostMedia[] {
  return media.map((item) => {
    if (item.url && item.dataUrl) {
      const { dataUrl: _omit, ...rest } = item;
      return rest;
    }
    return item;
  });
}

function replaceFileExt(name: string, ext: string): string {
  const cleaned = name.replace(/\.[^.]+$/, '');
  return `${cleaned || 'image'}${ext}`;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not decode image "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compress/resize a raster image in the browser if it exceeds targetBytes or maxDimension,
 * or if its format is not allowed (e.g. WebP on LinkedIn).
 * Leaves GIFs, PDFs, and videos untouched.
 */
export async function compressImageFile(
  file: File,
  opts: {
    maxBytes: number;
    targetBytes?: number;
    maxDimension?: number;
    allowWebp?: boolean;
  },
): Promise<File> {
  const mime = (file.type || '').toLowerCase();
  if (!COMPRESSIBLE_IMAGE_MIMES.has(mime)) {
    return file;
  }

  const targetBytes = Math.min(opts.targetBytes ?? 650 * 1024, opts.maxBytes);
  const maxDim = opts.maxDimension ?? 2048;
  const needsFormatConvert = mime === 'image/webp' && opts.allowWebp === false;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return file;
  }

  let img: HTMLImageElement;
  try {
    img = await loadImageFromFile(file);
  } catch {
    return file;
  }

  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  const withinDims = origW <= maxDim && origH <= maxDim;

  if (!needsFormatConvert && withinDims && file.size <= targetBytes) {
    return file;
  }

  // Pick output format: keep WebP only if allowed and source was WebP; otherwise JPEG
  // (JPEG compresses screenshots & photos far better than PNG and works on both LinkedIn & X).
  const outMime = mime === 'image/webp' && opts.allowWebp ? 'image/webp' : 'image/jpeg';
  const outExt = outMime === 'image/webp' ? '.webp' : '.jpg';

  let scale = Math.min(1, maxDim / Math.max(origW, origH, 1));
  const qualities = [0.88, 0.8, 0.72, 0.62, 0.52, 0.42];
  let bestBlob: Blob | null = null;

  for (let pass = 0; pass < 3; pass++) {
    const w = Math.max(1, Math.round(origW * scale));
    const h = Math.max(1, Math.round(origH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) break;

    if (outMime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0, w, h);

    for (const q of qualities) {
      const blob = await canvasToBlob(canvas, outMime, q);
      if (!blob) continue;
      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
      }
      if (blob.size <= targetBytes) {
        return new File([blob], replaceFileExt(file.name, outExt), {
          type: outMime,
          lastModified: file.lastModified,
        });
      }
    }

    // Still larger than targetBytes: shrink dimensions and try again
    scale *= 0.78;
  }

  if (bestBlob && (needsFormatConvert || bestBlob.size < file.size)) {
    return new File([bestBlob], replaceFileExt(file.name, outExt), {
      type: outMime,
      lastModified: file.lastModified,
    });
  }

  return file;
}

export async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

function getHttpStatus(err: unknown): number | undefined {
  if (err && typeof err === 'object' && 'response' in err) {
    const resp = (err as { response?: { status?: number } }).response;
    return resp?.status;
  }
  return undefined;
}

/**
 * Upload media (image, gif, pdf, video) cleanly without hitting 413 Request Entity Too Large:
 * 1. Compresses large raster images in-browser.
 * 2. Requests a tiny presigned S3 PUT URL from the backend and uploads binary directly to S3.
 * 3. Falls back to backend upload (or inline compressed dataUrl in local dev without S3) if needed.
 */
export async function uploadMediaWithPresign(opts: {
  file: File;
  kind: ContentPostMedia['kind'];
  presignEndpoint: string;
  fallbackUploadEndpoint: string;
  maxBytes: number;
  allowWebp?: boolean;
  rulesHint?: string;
}): Promise<ContentPostMedia> {
  let workingFile = opts.file;

  // Step 1: Compress large raster images before uploading
  if (opts.kind === 'image') {
    workingFile = await compressImageFile(workingFile, {
      maxBytes: opts.maxBytes,
      targetBytes: Math.min(1.2 * 1024 * 1024, opts.maxBytes),
      maxDimension: 2048,
      allowWebp: opts.allowWebp,
    });
  }

  if (workingFile.size > opts.maxBytes) {
    const mb = Math.round(opts.maxBytes / (1024 * 1024));
    throw new Error(
      [
        `"${opts.file.name}" exceeds ${mb} MB.`,
        opts.rulesHint,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  const id = crypto.randomUUID();
  const mimeType =
    workingFile.type ||
    (opts.kind === 'video'
      ? 'video/mp4'
      : opts.kind === 'gif'
        ? 'image/gif'
        : opts.kind === 'document'
          ? 'application/pdf'
          : 'image/jpeg');
  const safeName = workingFile.name.slice(0, 200);

  // Step 2: Direct-to-S3 presigned PUT (bypasses nginx/Express body limits for images & videos)
  let s3Unavailable = false;
  try {
    const presignRes = await api.post<{ success: boolean; data: PresignMediaResponse }>(
      opts.presignEndpoint,
      {
        id,
        kind: opts.kind,
        name: safeName,
        mimeType,
        sizeBytes: workingFile.size,
      },
    );
    const signed = presignRes.data?.data;
    if (signed?.uploadUrl && signed?.url) {
      const putRes = await fetch(signed.uploadUrl, {
        method: 'PUT',
        body: workingFile,
        headers: signed.headers,
      });
      if (putRes.ok) {
        return {
          id: signed.id,
          kind: signed.kind,
          name: signed.name,
          mimeType: signed.mimeType,
          sizeBytes: workingFile.size,
          url: signed.url,
          s3Key: signed.s3Key,
        };
      }
    }
  } catch (err) {
    const status = getHttpStatus(err);
    if (status === 503) {
      s3Unavailable = true;
    }
    // Otherwise (e.g. S3 CORS not configured yet or network error on PUT), fall through to fallback
  }

  // Step 3: Fallback path — keep payload small enough for nginx (1 MB default -> ~600 KB binary)
  if (opts.kind === 'image' && workingFile.size > 600 * 1024) {
    workingFile = await compressImageFile(workingFile, {
      maxBytes: 600 * 1024,
      targetBytes: 550 * 1024,
      maxDimension: 1600,
      allowWebp: opts.allowWebp,
    });
  }

  const dataUrl = await readFileAsDataUrl(workingFile);
  const localItem: ContentPostMedia = {
    id,
    kind: opts.kind,
    name: workingFile.name.slice(0, 200),
    mimeType: workingFile.type || mimeType,
    sizeBytes: workingFile.size,
    dataUrl,
  };

  if (!s3Unavailable) {
    try {
      const res = await api.post<{ success: boolean; data: ContentPostMedia }>(
        opts.fallbackUploadEndpoint,
        localItem,
      );
      if (res.data?.data?.url) {
        // Strip dataUrl once hosted on S3
        const { dataUrl: _omit, ...hosted } = res.data.data;
        return hosted;
      }
    } catch (err) {
      const status = getHttpStatus(err);
      if (status === 413) {
        throw new Error(
          `Upload of "${opts.file.name}" was rejected because the server payload limit was exceeded. Enable S3 CORS for direct uploads or increase nginx client_max_body_size.`,
        );
      }
      if (status !== 503) {
        throw err;
      }
    }
  }

  return localItem;
}
