import Image from 'next/image';
import Link from 'next/link';
import { publicMetadata, site } from '@/lib/seo';
import { byline, postCatalog } from './posts';

export const metadata = publicMetadata(
  '/blog',
  'Blog | LinkedIn content and client outreach',
  'Practical guides for founders, freelancers and agencies on writing LinkedIn posts, finding prospects and starting client conversations.',
);

export default function Blog() {
  const ordered = [...postCatalog].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'GrowSeeker Blog',
            url: site + '/blog',
            blogPost: ordered.map((p) => ({
              '@type': 'BlogPosting',
              headline: p.title,
              url: site + '/blog/' + p.slug,
              datePublished: p.published,
              dateModified: p.updated,
              keywords: p.tags.join(', '),
              articleSection: p.category,
              image: site + p.cover.src,
            })),
          }).replace(/</g, '\\u003c'),
        }}
      />
      <div className="intro">
        <small>GrowSeeker blog</small>
        <h1>From posts to conversations</h1>
        <p>Practical guides for founders and agencies building a client base on LinkedIn and X.</p>
      </div>
      {ordered.map((p) => (
        <Link className="story" key={p.slug} href={'/blog/' + p.slug}>
          <div className="story-cover">
            <Image
              src={p.cover.src}
              alt={p.cover.alt}
              width={p.cover.width}
              height={p.cover.height}
            />
          </div>
          <div>
            <small>{p.category}</small>
            <h2>{p.title}</h2>
            <p>{p.description}</p>
            <ul className="tags">
              {p.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <address>
              {p.author} · {byline(p)}
            </address>
            <strong>Read the guide →</strong>
          </div>
        </Link>
      ))}
    </>
  );
}
