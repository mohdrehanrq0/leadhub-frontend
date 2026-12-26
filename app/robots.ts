import type { MetadataRoute } from 'next';
import { site } from '../lib/seo';

export default function robots(): MetadataRoute.Robots {
  // Allow crawlers to see the noindex tag on private routes.
  return { rules: { userAgent: '*', allow: '/' }, sitemap: site + '/sitemap.xml' };
}
