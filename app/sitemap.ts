import { postCatalog } from './blog/posts';
import type { MetadataRoute } from 'next';
import { publicPaths, site } from '../lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = publicPaths.includes('/blog') ? publicPaths : [...publicPaths, '/blog'];
  return [
    ...paths.map((path) => ({ url: new URL(path, site).href })),
    ...postCatalog.map((post) => ({
      url: site + '/blog/' + post.slug,
      lastModified: post.updated,
    })),
  ];
}
