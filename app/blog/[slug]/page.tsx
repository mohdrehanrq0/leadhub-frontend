import { Fragment, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { site, publicMetadata } from '@/lib/seo';
import {
  formatPublished,
  getPostCard,
  loadPost,
  plainText,
  postSlugs,
  readingMinutes,
  relatedPosts,
  wordCount,
} from '../posts';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return postSlugs.map((slug) => ({ slug }));
}

async function read({ params }: Props) {
  const { slug } = await params;
  return (await loadPost(slug)) ?? notFound();
}

function renderInline(text: string) {
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    if (match[1] && match[2]) {
      const href = match[2];
      if (href.startsWith('/')) {
        nodes.push(
          <Link key={key++} href={href}>
            {match[1]}
          </Link>,
        );
      } else {
        nodes.push(
          <a key={key++} href={href} target="_blank" rel="noopener noreferrer">
            {match[1]}
          </a>,
        );
      }
    } else if (match[3]) {
      nodes.push(<strong key={key++}>{match[3]}</strong>);
    } else if (match[4]) {
      nodes.push(<em key={key++}>{match[4]}</em>);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

export async function generateMetadata(props: Props) {
  const { slug } = await props.params;
  const p = getPostCard(slug) ?? notFound();
  const canonical = site + '/blog/' + p.slug;
  const coverUrl = site + p.cover.src;
  const meta = publicMetadata(`/blog/${p.slug}`, p.title, p.description);
  return {
    ...meta,
    keywords: [p.primaryKeyword, ...p.tags],
    authors: [{ name: p.author }],
    category: p.category,
    alternates: {
      ...meta.alternates,
      canonical,
    },
    openGraph: {
      ...meta.openGraph,
      type: 'article' as const,
      url: canonical,
      publishedTime: p.published,
      modifiedTime: p.updated,
      authors: [p.author],
      section: p.category,
      tags: p.tags,
      images: [
        {
          url: coverUrl,
          width: p.cover.width,
          height: p.cover.height,
          alt: p.cover.alt,
        },
      ],
    },
    twitter: {
      ...meta.twitter,
      card: 'summary_large_image' as const,
      title: p.title,
      description: p.description,
      images: [coverUrl],
    },
  };
}

export default async function Article(props: Props) {
  const p = await read(props);
  const url = site + '/blog/' + p.slug;
  const coverUrl = site + p.cover.src;
  const related = relatedPosts(p.slug);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.description,
        mainEntityOfPage: url,
        url,
        articleSection: p.category,
        keywords: p.tags.join(', '),
        inLanguage: 'en',
        datePublished: p.published,
        dateModified: p.updated,
        image: coverUrl,
        wordCount: wordCount(p),
        timeRequired: 'PT' + readingMinutes(p) + 'M',
        author: { '@type': 'Person', name: p.author },
        publisher: {
          '@type': 'Organization',
          name: 'GrowSeeker',
          logo: site + '/brand/growseeker-logo.png',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          ['Home', site],
          ['Blog', site + '/blog'],
          [p.title, url],
        ].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: p.faq.map(([name, text]) => ({
          '@type': 'Question',
          name,
          acceptedAnswer: { '@type': 'Answer', text: plainText(text) },
        })),
      },
    ],
  };

  const ctaHeading = p.cta?.heading ?? 'Have a question worth writing about?';
  const ctaBody =
    p.cta?.body ??
    'Start a LinkedIn draft in GrowSeeker. Save it for later or schedule it when you’re ready.';
  const ctaLabel = p.cta?.label ?? 'Start free →';
  const ctaHref = p.cta?.href ?? '/signup';

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <header className="intro">
        <p>
          <Link href="/blog">← All articles</Link>
        </p>
        <p className="eyebrow">{p.category}</p>
        <h1>{p.title}</h1>
        <ul className="tags" aria-label="Article tags">
          {p.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <address>
          By {p.author} ·{' '}
          <time dateTime={p.published}>{formatPublished(p.published)}</time>
          {' · '}
          {readingMinutes(p)} min read
          {p.updated !== p.published && (
            <>
              {' '}
              · Updated <time dateTime={p.updated}>{formatPublished(p.updated)}</time>
            </>
          )}
        </address>
        <figure className="hero-figure">
          <Image
            src={p.cover.src}
            alt={p.cover.alt}
            width={p.cover.width}
            height={p.cover.height}
            sizes="(max-width: 980px) 90vw, 930px"
            preload
            fetchPriority="high"
          />
          <figcaption>{p.cover.alt}</figcaption>
        </figure>
      </header>
      <div className="reading">
        <nav aria-label="Table of contents">
          <small>In this guide</small>
          {p.sections.map((s) => (
            <a key={s.id} href={'#' + s.id}>
              {s.heading}
            </a>
          ))}
          <a href="#faq">Common questions</a>
        </nav>
        <div>
          <p>{renderInline(p.intro)}</p>
          {p.pricesChecked && <p className="prices-note">{p.pricesChecked}</p>}
          <aside>
            <small>Quick answer</small>
            <p>{renderInline(p.answer)}</p>
          </aside>
          <section id="example">
            <h2>Before and after</h2>
            <div className="example">
              <blockquote>
                <small>Before</small>
                {p.example[0]}
              </blockquote>
              <blockquote>
                <small>After</small>
                {p.example[1]}
              </blockquote>
            </div>
          </section>
          {p.sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((t, idx) => (
                <p key={idx}>{renderInline(t)}</p>
              ))}
              {s.bullets && s.bullets.length > 0 && (
                <ul>
                  {s.bullets.map((b, idx) => (
                    <li key={idx}>{renderInline(b)}</li>
                  ))}
                </ul>
              )}
              {s.table && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {s.table.headers.map((h) => (
                          <th key={h} scope="col">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>{renderInline(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {s.quote && <blockquote>{s.quote}</blockquote>}
              {s.image && (
                <figure className="article-figure">
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    width={s.image.width}
                    height={s.image.height}
                    sizes="(max-width: 800px) 90vw, 690px"
                    loading="lazy"
                  />
                  <figcaption>{s.image.caption ?? s.image.alt}</figcaption>
                </figure>
              )}
            </section>
          ))}
          <section id="faq">
            <h2>Common questions</h2>
            {p.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{renderInline(a)}</p>
              </details>
            ))}
          </section>
          <aside>
            <h2>{ctaHeading}</h2>
            <p>{ctaBody}</p>
            <Link className="cta" href={ctaHref}>
              {ctaLabel}
            </Link>
          </aside>
          {related.length > 0 && (
            <nav className="related" aria-label="Related articles">
              <h2>Related guides</h2>
              <ul>
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={'/blog/' + item.slug}>{item.title}</Link>
                    <small>{item.category}</small>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <p>
            <Link href="/blog">← Back to the blog</Link>
          </p>
        </div>
      </div>
    </article>
  );
}
