import type { PostCard } from './posts/types';

export type ArchiveQuery = Record<string, string | string[] | undefined>;
export const pageSize = 9;

function scalar(value: ArchiveQuery[string]) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

export function archiveUrl(page: number, q: string, category: string) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  if (page > 1) params.set('page', String(page));
  return params.size ? `/blog?${params}` : '/blog';
}

export function getArchive(posts: readonly PostCard[], query: ArchiveQuery) {
  const categories = [...new Set(posts.map((post) => post.category))].sort();
  const category = scalar(query.category);
  const q = scalar(query.q).slice(0, 120);
  const words = q.toLowerCase().split(/\s+/);
  const matches = posts.filter((post) => {
    if (category && category !== post.category) return false;
    if (!q) return true;
    const text = [post.title, post.description, post.category, post.primaryKeyword, ...post.tags]
      .join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  }).sort((a, b) => b.published.localeCompare(a.published));

  const total = matches.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const raw = scalar(query.page);
  const page = /^\d+$/.test(raw) ? Math.min(pages, Math.max(1, Number(raw))) : 1;
  const offset = (page - 1) * pageSize;
  const items = matches.slice(offset, offset + pageSize);
  const numbers = Array.from({ length: pages }, (_, index) => index + 1)
    .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return { category, categories, q, total, pages, page, offset, items, numbers };
}
