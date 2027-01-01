import type { Post } from './types';

const post: Post = {
  "slug": "blog-pagination-seo",
  "title": "Blog Pagination SEO: Can Google Discover Posts Behind a Load More Button?",
  "description": "Fix blog pagination SEO so older articles behind Load More buttons stay crawlable. Includes a 128-post archive diagram, topic hubs, and canonical rules.",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-11-25",
  "updated": "2026-11-25",
  "category": "Articles and SEO",
  "primaryKeyword": "blog pagination SEO",
  "tags": [
    "Articles and SEO",
    "blog pagination SEO",
    "SEO"
  ],
  "cover": {
    "src": "/landing/screens/articles.webp",
    "alt": "GrowSeeker articles view organizing large B2B blog libraries across categories and hubs",
    "width": 2030,
    "height": 864
  },
  "intro": "A 'Load More' button or infinite scroll looks sleek on a 12-post startup blog—right up until you publish your 100th or 200th article and realize older guides are buried seven JavaScript button clicks deep where Googlebot never clicks. Getting blog pagination SEO right ensures every older article remains reachable through clean, crawlable links and topic hubs rather than disappearing into an unlinked archive.",
  "answer": "Googlebot does not click 'Load More' buttons or scroll infinitely to trigger JavaScript fetches. Fix blog pagination SEO by backing any Load More UI with real, crawlable paginated `<a href>` URLs (such as `/blog?page=2`), pairing them with category/topic hub pages, and giving every paginated page its own self-referencing canonical URL.",
  "example": [
    "Showing 12 posts on `/blog` with a React `onClick` 'Load More' button that fetches posts 13–128 only after a user clicks—leaving 116 posts unreachable from `/blog` HTML.",
    "Backing a 128-post archive with crawlable paginated `<a href>` URLs plus category hubs aligned with B2B blog content strategy and SEO for SaaS startups."
  ],
  "sections": [
    {
      "id": "can-google-discover-posts-behind-load-more",
      "heading": "Can Google discover posts behind a Load More button? Core blog pagination SEO rules",
      "paragraphs": [
        "Google's official documentation on [Pagination Best Practices for Google](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) and [SEO Link Best Practices for Google](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) is unambiguous: Googlebot does not simulate user clicks on `<button>Load More</button>` elements or scroll down endlessly to fire IntersectionObserver hooks. If your archive relies solely on client-side Load More without real crawlable `<a href>` pagination URLs, every post past page one loses its primary internal link path from `/blog`.",
        "Relying exclusively on `/sitemap.xml` does not solve the problem either. While a sitemap helps Google discover URLs initially, removing internal link paths from `/blog` cuts off internal link equity and click depth—turning older posts into near-orphans as soon as newer posts push them off page one.",
        "Designing clean pagination + topic hubs early is a foundational pillar of [B2B blog content strategy](/blog/b2b-blog-content-strategy) and [SEO for SaaS startups](/blog/seo-for-saas-startups) once your library scales past 30–50 articles."
      ],
      "image": {
        "src": "/landing/screens/articles.webp",
        "alt": "GrowSeeker articles workspace structured for clean multi-cluster B2B blog navigation",
        "width": 2030,
        "height": 864,
        "caption": "Grouping a 100+ post archive into crawlable category hubs keeps click depth shallow as your library grows."
      }
    },
    {
      "id": "diagram-128-post-archive-pagination-hubs",
      "heading": "Architecture blueprint: a 128-post archive with linked pagination and topic hubs",
      "paragraphs": [
        "Below is a clean, crawlable architecture for a 128-post SaaS blog (at 16–20 posts per page, yielding 7–8 paginated pages) combined with 6 focused topic hubs so NO article sits more than 2–3 clicks away from `/blog`."
      ],
      "table": {
        "headers": [
          "Archive Layer",
          "Exact URL Pattern (Crawlable `<a href>`)",
          "Posts / Links Shown",
          "Canonical & Click-Depth Rule"
        ],
        "rows": [
          [
            "Main Blog Index",
            "`/blog`",
            "Latest 16–20 posts + visible links to all 6 Category Hubs + numbered `<a href=\"/blog?page=2\">` pagination",
            "Self-canonical `/blog`; click depth = 1 from homepage"
          ],
          [
            "Paginated Archive Pages",
            "`/blog?page=2` through `/blog?page=8` (or `/blog/page/2`)",
            "Next 16–20 chronological posts + Previous / Next + numbered page links (`1, 2, 3 ... 8`)",
            "EVERY page has a SELF-canonical (`/blog?page=2` -> `/blog?page=2`, NEVER canonicalized to page 1)"
          ],
          [
            "Topic / Category Hubs (6 Hubs)",
            "`/blog/category/linkedin-prospecting`, `/blog/category/tool-comparisons`, etc.",
            "Curated list of 15–25 posts in that single cluster + short editorial intro",
            "Self-canonical; cuts click depth for older posts from 7 hops down to 2 hops"
          ],
          [
            "Contextual In-Body Cross-Links",
            "In-article `<a href=\"/blog/slug\">` inside every post",
            "2–4 contextual links per article connecting background guides, next steps, and return links",
            "Passes topical relevance directly between closely related articles"
          ]
        ]
      }
    },
    {
      "id": "making-load-more-seo-friendly",
      "heading": "How to keep a smooth Load More UX while staying 100% crawlable",
      "paragraphs": [
        "You do not have to choose between a modern user interface and clean SEO. Use **progressive enhancement**: render a standard `<a href=\"/blog?page=2\">Load More / Page 2</a>` link in the server HTML (plus numbered page links), and optionally intercept clicks in JavaScript on the client to append the next 16 cards smoothly while updating the browser URL via `history.pushState`. Human users get smooth browsing, while Googlebot follows the standard `<a href>` URLs cleanly with zero JavaScript clicks required.",
        "One exception: if your blog currently has under 60–80 lightweight post cards (title + short excerpt, minimal DOM weight) and renders cleanly as static HTML, displaying all cards grouped neatly under filterable category sections with real `<a href>` links works surprisingly well too—just switch to numbered server pagination once DOM size exceeds ~1,500 elements or page load slows on mobile."
      ],
      "bullets": [
        "Link directly to pages 1, 2, 3 ... N (not only Next/Previous): Linking numbered pages reduces crawl depth from 8 sequential hops down to 2 hops.",
        "Never block `?page=` query parameters in `robots.txt`: Blocking pagination query parameters hides your entire archive from crawlers.",
        "Never put `noindex` on `/blog?page=2`: While Google may follow links temporarily, long-term `noindex` pages eventually get crawled less frequently and stop passing link equity cleanly.",
        "Verify with `curl`: Check that `curl -s https://yourdomain.com/blog?page=2` returns HTTP 200 with posts 17–32 directly in the server HTML."
      ]
    },
    {
      "id": "should-page-two-point-to-page-one",
      "heading": "Should page two (`/blog?page=2`) canonicalize to page one (`/blog`)?",
      "paragraphs": [
        "**No—never point page 2's canonical tag to page 1.** This is one of the most common and destructive pagination SEO mistakes. Page 2 lists a completely different set of articles than page 1; setting `rel=\"canonical\"` from `/blog?page=2` to `/blog` tells Google that page 2 is a duplicate of page 1, causing Google to ignore page 2 and drop the crawl paths to every older post listed there.",
        "Google's official pagination guide explicitly instructs giving **each paginated page its own self-referencing canonical URL** (`/blog?page=2` canonicalizes to `/blog?page=2`, `/blog?page=3` to `/blog?page=3`), paired with unique `<title>` tags such as `GrowSeeker Blog — Page 2`.",
        "Once your archive crosses 100 posts, checking raw server HTML on `/blog?page=2` and your category hubs after every major deploy ensures older high-intent guides never quietly slip out of Google's crawl path."
      ]
    }
  ],
  "faq": [
    [
      "Should page two point to page one?",
      "No. Never canonicalize /blog?page=2 to /blog. Each paginated archive page lists distinct articles and must have its own self-referencing canonical URL so Google continues crawling and indexing older posts."
    ],
    [
      "Does Google still use rel=\"next\" and rel=\"prev\" tags for pagination?",
      "Google no longer uses rel=next/prev as an indexing signal. Instead, focus on real crawlable <a href> pagination links, self-referencing canonicals on each page, and category/topic hubs that keep click depth shallow."
    ],
    [
      "How many posts should appear per paginated blog page?",
      "12 to 24 posts per page is the practical sweet spot—enough links per page to keep total page count compact (for example, 6–10 pages for a 150–200 post archive) without bloating mobile DOM size or image loading."
    ]
  ],
  "cta": {
    "heading": "Use the audit to select a post to refresh",
    "body": "Once every older article in your archive is cleanly crawlable and linked into topic hubs, revive your strongest evergreen posts by scheduling fresh takeaways on LinkedIn and X inside GrowSeeker.",
    "label": "Start free on GrowSeeker",
    "href": "/signup"
  }
};

export default post;
