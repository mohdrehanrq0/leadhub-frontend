import { Fragment, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { site, publicMetadata } from '@/lib/seo';
import { posts, byline } from '../posts';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

async function read({ params }: Props) {
  const { slug } = await params;
  return posts.find((p) => p.slug === slug) ?? notFound();
}

function renderInline(text: string) {
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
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
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

export async function generateMetadata(props: Props) {
  const p = await read(props);
  const canonical = site + '/blog/' + p.slug;
  const coverUrl = site + p.cover.src;
  const meta = publicMetadata(`/blog/${p.slug}`, p.title, p.description);
  return {
    ...meta,
    authors: [{ name: p.author }],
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
        inLanguage: 'en',
        datePublished: p.published,
        dateModified: p.updated,
        image: coverUrl,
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
          acceptedAnswer: { '@type': 'Answer', text },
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
      <div className="intro">
        <Link href="/blog">← All articles</Link>　<small>{p.category}</small>
        <h1>{p.title}</h1>
        <address>
          By {p.author} · {byline(p)}
          {p.updated !== p.published && (
            <>
              {' '}
              · Updated <time>{p.updated}</time>
            </>
          )}
        </address>
        <figure className="hero-figure">
          <Image
            src={p.cover.src}
            alt={p.cover.alt}
            width={p.cover.width}
            height={p.cover.height}
            priority
          />
        </figure>
      </div>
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
            {renderInline(p.answer)}
          </aside>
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
                          <th key={h}>{h}</th>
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
                  />
                  {s.image.caption && <figcaption>{s.image.caption}</figcaption>}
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
          <Link href="/blog">← Back to the blog</Link>
        </div>
      </div>
    </article>
  );
}
