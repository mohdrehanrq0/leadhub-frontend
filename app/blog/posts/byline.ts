import type { Post, PostCard } from './types';

export function formatPublished(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function wordCount(post: Post) {
  return [
    post.intro,
    post.answer,
    ...post.example,
    ...post.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      s.quote ?? '',
      ...(s.bullets ?? []),
      ...(s.table ? [s.table.headers.join(' '), ...s.table.rows.flat()] : []),
    ]),
    ...post.faq.flat(),
  ]
    .join(' ')
    .trim()
    .split(/\s+/).length;
}

export function readingMinutes(post: Post) {
  return Math.max(1, Math.ceil(wordCount(post) / 210));
}

export function byline(post: Post | PostCard) {
  const minutes = 'readingMinutes' in post ? post.readingMinutes : readingMinutes(post);
  return formatPublished(post.published) + ' · ' + minutes + ' min read';
}

export function plainText(text: string) {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');
}
