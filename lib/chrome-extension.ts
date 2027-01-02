export const chromeStoreUrl =
  'https://chromewebstore.google.com/detail/growseeker/hohdkepcappcanpokbmdnkieeooffelp';

type TokenStatus = { lastUsedAt?: string | null; expiresAt?: string | null; revokedAt?: string | null };

// Match Settings: generating a token alone doesn't mean the extension has used it.
export function hasConnectedExtension(tokens: TokenStatus[]) {
  return tokens.some((t) => t.lastUsedAt && !t.revokedAt &&
    (!t.expiresAt || Date.parse(t.expiresAt) > Date.now()));
}
