import type { Metadata } from 'next';

export const site = 'https://growseeker.com';
export const publicPaths = [
  '/', '/blog', '/tools', '/contact', '/privacy', '/terms', '/cookies', '/dpa',
  '/acceptable-use', '/refund-policy',
] as const;

export function publicMetadata(path: typeof publicPaths[number] | `/blog/${string}`, title: string, description: string): Metadata {
  const url = new URL(path, site).href;
  const image = site + '/brand/growseeker-social.png';
  const fullTitle = title + ' | GrowSeeker';
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website', siteName: 'GrowSeeker', url, title: fullTitle, description,
      images: [{ url: image, width: 1200, height: 630, alt: 'GrowSeeker' }],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [image] },
  };
}
