/**
 * Repair LinkedIn CDN URLs that were mis-joined as `…shrink_/800_800…`
 * (extra slash between VectorImage rootUrl prefix and size segment).
 * That path does not match the signed token → CDN 403 InvalidToken.
 */
export function normalizeLinkedInMediaUrl(
  url: string | null | undefined,
): string | null {
  if (!url || typeof url !== 'string') return null;
  let u = url.trim();
  if (!u) return null;
  u = u.replace(/(shrink)_\/(\d+_\d+)/gi, '$1_$2');
  u = u.replace(/(profile-displayphoto-shrink)_\/(\d+_\d+)/gi, '$1_$2');
  u = u.replace(/(profile-framedphoto-shrink)_\/(\d+_\d+)/gi, '$1_$2');
  u = u.replace(/(company-logo_shrink)_\/(\d+_\d+)/gi, '$1_$2');
  u = u.replace(
    /(profile-displayphoto-shrink_\d+_\d+)\/profile-displayphoto-shrink_\d+_\d+\//gi,
    '$1/',
  );
  u = u.replace(
    /(profile-framedphoto-shrink_\d+_\d+)\/profile-framedphoto-shrink_\d+_\d+\//gi,
    '$1/',
  );
  return u;
}

export function isUsableLinkedInAvatar(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const raw = url.trim();
  if (!raw || raw.length < 12) return false;
  const u = normalizeLinkedInMediaUrl(raw) || raw;
  if (/shrink_\/\d+_\d+/i.test(u)) return false;
  if (!/licdn\.com|media\.linkedin\.com/i.test(u)) return false;
  if (!/\/dms\/|profile-displayphoto|profile-framedphoto/i.test(u)) return false;
  if (/sprite|ghost|data:image/i.test(u)) return false;
  return true;
}
