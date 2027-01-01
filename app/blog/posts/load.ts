import type { Post } from './types';
import { getPostCard } from './catalog';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function loadPost(slug: string) {
  if (!SLUG.test(slug) || !getPostCard(slug)) return null;
  try {
    const mod = (await import(`./${slug}`)) as { default: Post };
    return mod.default ?? null;
  } catch {
    return null;
  }
}
