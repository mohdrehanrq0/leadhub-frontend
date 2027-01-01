import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { publicMetadata, site } from '@/lib/seo';
import { byline, postCatalog } from './posts';
import { archiveUrl, getArchive, type ArchiveQuery } from './archive';

type Props = { searchParams: Promise<ArchiveQuery> };

export async function generateMetadata({ searchParams }: Props) {
  const { page, category, q } = getArchive(postCatalog, await searchParams);
  const title = 'Blog | LinkedIn content and client outreach' + (page > 1 ? ' | Page ' + page : '');
  const meta = publicMetadata('/blog', title,
    'Practical guides for founders, freelancers and agencies on writing LinkedIn posts, finding prospects and starting client conversations.');
  const url = site + archiveUrl(page, q, category);
  return {
    ...meta,
    alternates: { canonical: url },
    openGraph: { ...meta.openGraph, url },
    robots: { index: !q && !category, follow: true },
  };
}

export default async function Blog({ searchParams }: Props) {
  const query = await searchParams;
  const { q, category, categories, items, page, pages, total, offset, numbers } = getArchive(postCatalog, query);
  const href = (n: number) => archiveUrl(n, q, category);
  if (category && !categories.includes(category)) redirect(archiveUrl(1, q, ''));
  if (query.page !== undefined && (page === 1 || query.page !== String(page))) {
    redirect(href(page));
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'GrowSeeker Blog',
          url: site + href(page),
          blogPost: items.map((p) => ({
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
      }} />
      <div className="archive-hero">
        <small>GrowSeeker blog</small>
        <h1>From posts to conversations</h1>
        <p>Practical guides for founders and agencies building a client base on LinkedIn and X.</p>
      </div>
      <form id="blog-results" className="archive-tools" method="get" action="/blog" role="search" key={href(page)}>
        <label>
          <Search size={19} aria-hidden />
          <input type="search" name="q" aria-label="Search all articles" placeholder="Search articles or keywords" defaultValue={q} maxLength={120} />
        </label>
        <select aria-label="Filter by topic" name="category" defaultValue={category}>
          <option value="">All topics</option>
          {categories.map((topic) => <option key={topic}>{topic}</option>)}
        </select>
        <button type="submit">Search</button>
      </form>
      <div className="archive-status">
        <span>{total ? `Showing ${offset + 1}–${offset + items.length} of ${total}` : '0'} {total === 1 ? 'article' : 'articles'}</span>
        {(q || category) && <Link href="/blog">Clear filters</Link>}
      </div>
      {!total && <div className="archive-empty"><h2>No articles found</h2><p>Try a shorter search or choose another topic.</p></div>}
      <div className="archive-grid">
        {items.map((p, index) => (
          <Link className="archive-card" key={p.slug} href={'/blog/' + p.slug} prefetch={false}>
            <Image src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height}
              sizes="(max-width: 620px) 90vw, (max-width: 960px) 44vw, (max-width: 1220px) 29vw, 352px"
              {...(index === 0
                ? { preload: true, fetchPriority: 'high' as const }
                : index < 3
                  ? { loading: 'eager' as const }
                  : { loading: 'lazy' as const })} />
            <div className="archive-copy">
              <small>{p.category}</small>
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <address>{p.author}<br />{byline(p)} <ArrowRight size={18} aria-hidden /></address>
            </div>
          </Link>
        ))}
      </div>
      {pages > 1 && (
        <nav className="archive-pages" aria-label="Blog pages">
          {page > 1 && <Link href={href(page - 1) + "#blog-results"} rel="prev" aria-label="Previous page"><ArrowLeft size={18} /><span>Previous</span></Link>}
          {numbers.map((n, index) => (
            <Fragment key={n}>
              {index > 0 && numbers[index - 1] < n - 1 && <span aria-hidden>…</span>}
              <Link href={href(n) + "#blog-results"} aria-label={'Page ' + n} aria-current={page === n ? 'page' : undefined}>{n}</Link>
            </Fragment>
          ))}
          {page < pages && <Link href={href(page + 1) + "#blog-results"} rel="next" aria-label="Next page"><span>Next</span><ArrowRight size={18} /></Link>}
        </nav>
      )}
    </>
  );
}
