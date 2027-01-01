import type { Post } from './types';

const post: Post = {
  "slug": "orphan-page-audit",
  "title": "Orphan Page Audit: Which Sitemap Posts Have No Incoming Internal Links?",
  "description": "Run an orphan page audit by joining your XML sitemap with an internal link crawl. Includes a spreadsheet join template and contextual hub linking rules.",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-03",
  "updated": "2026-12-03",
  "category": "Articles and SEO",
  "primaryKeyword": "orphan page audit",
  "tags": [
    "Articles and SEO",
    "orphan page audit",
    "SEO"
  ],
  "cover": {
    "src": "/landing/screens/articles.webp",
    "alt": "GrowSeeker articles view organizing published guides so every post connects to a topic hub",
    "width": 2030,
    "height": 864
  },
  "intro": "Publishing a well-researched blog post and adding it to your XML sitemap does not mean readers—or search engines—can easily discover it while browsing your site. Once a blog passes 50 or 100 articles, older guides routinely fall off page one of the blog index and sit with zero contextual links pointing to them from other articles. A fast orphan page audit finds those isolated URLs and connects them back into your topic clusters.",
  "answer": "Run an orphan page audit by comparing your canonical XML sitemap URLs against an internal link crawl of your live site. Any article with zero contextual in-body incoming links from other pages is an editorial orphan—fix it by adding a natural contextual link from a relevant hub or closely related guide where readers expect it.",
  "example": [
    "Assuming every published post is 'well linked' solely because it appears in /sitemap.xml and on page 8 of a paginated blog archive.",
    "Joining your sitemap against crawled in-body internal links, flagging 0-inbound posts, and wiring them into topic hubs as part of your B2B blog content strategy."
  ],
  "sections": [
    {
      "id": "which-sitemap-posts-have-no-incoming-links",
      "heading": "Which sitemap posts have no incoming internal links? How an orphan page audit works",
      "paragraphs": [
        "Google's official documentation on [SEO Link Best Practices for Google](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) explains that crawlable `<a href>` internal links with descriptive anchor text help Google discover pages and understand how topics relate across your site. Meanwhile, Google's guide to [Build and Submit a Sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) makes clear that a sitemap is a discovery hint—not a replacement for real internal navigation and contextual linking.",
        "Before running the audit, verify two prerequisites: export your clean list of canonical URLs from `/sitemap.xml` (removing trailing-slash inconsistencies so URLs match cleanly), and run a site crawl (using a crawler or a simple local script over your blog files) that counts **contextual in-body links** separately from global footer or pagination links. A post that is only reachable on page 7 of `/blog` is effectively invisible to human readers.",
        "Fixing orphan pages is one of the highest-leverage maintenance tasks in [SEO for SaaS startups](/blog/seo-for-saas-startups) because it costs zero new writing—it simply routes existing authority and reader traffic to guides you already worked hard to publish."
      ],
      "image": {
        "src": "/landing/screens/articles.webp",
        "alt": "GrowSeeker article workspace showing structured content clusters ready for internal linking",
        "width": 2030,
        "height": 864,
        "caption": "Reviewing posts by topic cluster makes it obvious which older guides lack contextual links from newer hubs."
      }
    },
    {
      "id": "spreadsheet-join-template",
      "heading": "Spreadsheet join template: URL, inbound count, and suggested parent hub",
      "paragraphs": [
        "Export two tabs into one spreadsheet—`Sitemap_URLs` (Column A) and `Crawl_Inlinks` (Column A = Target URL, Column B = Unique Contextual Inlinks)—then run a simple `=IFERROR(VLOOKUP(A2, Crawl_Inlinks!A:B, 2, FALSE), 0)` formula. The illustrative table below shows how the joined output flags orphans and assigns each one a specific parent page.",
        "Keeping this join table inside your editorial workbook turns internal linking from an afterthought into a five-minute release check. Every time you publish five new posts, add their slugs to the join sheet, assign at least one existing hub post to send a contextual return link back to each new URL, and confirm that no older guide dropped to zero incoming links during a site refactor."
      ],
      "table": {
        "headers": [
          "Sitemap URL (Illustrative)",
          "Contextual Inlinks",
          "Orphan Status",
          "Suggested Parent Hub / Source Post",
          "Natural Anchor & Placement"
        ],
        "rows": [
          [
            "/blog/linkedin-connections-csv-export",
            "0",
            "Orphan — Fix first",
            "/blog/check-linkedin-connections-visible-email",
            "Add 'LinkedIn connections CSV export' after the section on privacy settings"
          ],
          [
            "/blog/linkedin-inmail-credits",
            "0",
            "Orphan — Fix first",
            "/blog/linkedin-outreach-tools-for-small-businesses",
            "Add 'LinkedIn InMail credits' inside the Paid LinkedIn vs tool cost comparison"
          ],
          [
            "/blog/linkedin-utm-tracking",
            "1",
            "Under-linked",
            "/blog/content-distribution-strategy",
            "Add 'LinkedIn UTM tracking' in the distribution measurement checklist"
          ],
          [
            "/blog/how-to-write-linkedin-posts",
            "14",
            "Healthy hub",
            "None needed (already a hub)",
            "Use this hub to pass contextual links out to newer LinkedIn format guides"
          ]
        ]
      }
    },
    {
      "id": "four-step-orphan-fix-workflow",
      "heading": "Four-step workflow to reconnect orphan pages without stuffing links",
      "paragraphs": [
        "Never dump twenty orphan URLs into a generic 'Related reading' bullet list at the bottom of your homepage. Contextual links work best when they sit inside a sentence where a reader genuinely wants the next step or deeper explanation—forming a clean topic cluster inside your [B2B blog content strategy](/blog/b2b-blog-content-strategy).",
        "One exception: if your orphan audit uncovers an outdated announcement, an expired promo page, or a thin duplicate post that no longer serves any reader, do not force internal links to it—either refresh it, merge it into a stronger guide with a 301 redirect (see [keyword cannibalization audit](/blog/keyword-cannibalization-audit)), or remove it cleanly from the sitemap."
      ],
      "bullets": [
        "Step 1 — Normalize URLs before joining: Strip domain prefixes (`https://growseeker.com`) and trailing slashes in both tabs so `VLOOKUP` or `XLOOKUP` never misses a match.",
        "Step 2 — Sort ascending by Contextual Inlinks: Fix every 0-inlink post first, then tackle 1-inlink posts that target high-intent buyer keywords.",
        "Step 3 — Pair each orphan with 2 natural parent posts: Choose one broader hub post (background context) and one adjacent tactical post (next step), then write one helpful sentence linking naturally to the orphan.",
        "Step 4 — Re-crawl and verify: Re-run your link check after publishing edits to confirm zero broken relative paths and zero remaining 0-inlink editorial posts."
      ]
    },
    {
      "id": "does-a-sitemap-count-as-a-backlink",
      "heading": "Does an XML sitemap count as an internal link or backlink?",
      "paragraphs": [
        "No. An XML sitemap is a machine-readable discovery file that tells search engine crawlers which canonical URLs you want indexed—it does not pass internal link equity, it does not establish topical relationships between articles, and human readers never browse it. Even if a URL sits cleanly inside `/sitemap.xml`, it still needs real contextual `<a href>` links from relevant pages on your site to perform well in search and guide readers naturally through your content.",
        "In Next.js and static-generated blogs, it is also worth checking your actual rendered HTML or TypeScript post files rather than relying solely on sitemap checks. A quick script that extracts every internal `/blog/` link across your post directory gives you exact contextual inbound counts in under two seconds—with zero third-party crawler cost."
      ]
    }
  ],
  "faq": [
    [
      "Does a sitemap count as a backlink?",
      "No. A sitemap helps crawlers discover canonical URLs, but it does not pass internal link equity or tell Google how your articles connect topically. Every important post still needs contextual internal links from related pages."
    ],
    [
      "How many incoming internal links should a new blog post have?",
      "Aim for at least 2 to 3 contextual incoming links from relevant existing posts or topic hubs shortly after publishing—and more over time for core pillar guides."
    ],
    [
      "How often should a growing SaaS blog run an orphan page audit?",
      "Run a quick orphan check once a quarter—or immediately after publishing a large batch of new articles—so newly published posts always receive return links from your existing library."
    ]
  ],
  "cta": {
    "heading": "Use the audit to select a post to refresh",
    "body": "Once you reconnect isolated guides back into your topic clusters, share your newly strengthened posts across LinkedIn and X from GrowSeeker's publishing workspace.",
    "label": "Start free on GrowSeeker",
    "href": "/signup"
  }
};

export default post;
