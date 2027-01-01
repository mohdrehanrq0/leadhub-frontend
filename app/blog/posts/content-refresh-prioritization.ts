import type { Post } from './types';

const post: Post = {
  "slug": "content-refresh-prioritization",
  "title": "Content Refresh Prioritization: Which of Your First 100 Posts Should You Update First?",
  "description": "Master content refresh prioritization across your first 100 posts. Includes a weighted refresh queue template with owner, evidence, and review dates.",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-03",
  "updated": "2026-12-03",
  "category": "Articles and SEO",
  "primaryKeyword": "content refresh prioritization",
  "tags": [
    "Articles and SEO",
    "content refresh prioritization",
    "SEO"
  ],
  "cover": {
    "src": "/landing/screens/analytics.webp",
    "alt": "GrowSeeker analytics dashboard helping SaaS teams spot posts ready for a structured content refresh",
    "width": 2030,
    "height": 843
  },
  "intro": "Once a SaaS blog crosses 100 published posts, maintaining existing articles becomes just as important as publishing new ones—yet updating posts in random order wastes weeks of editorial energy. Refreshing a low-intent glossary post while a high-converting comparison page quietly loses clicks hurts pipeline directly. A disciplined content refresh prioritization queue focuses your limited hours on the handful of URLs where an update actually moves the needle.",
  "answer": "Run content refresh prioritization by scoring existing posts on three grounded signals: persistent click or impression declines over a comparable window, outdated product/pricing facts, and high commercial intent close to signup. Always separate normal seasonal dips from genuine decay before editing, and log an owner and next review date for every update.",
  "example": [
    "Updating your oldest blog posts in chronological order—spending four hours polishing a generic awareness post that gets zero signups while ignoring a slipping pricing comparison.",
    "Scoring posts by real Search Console trends, factual freshness, and buyer intent inside a structured refresh queue aligned with your B2B blog content strategy."
  ],
  "sections": [
    {
      "id": "which-of-first-100-posts-to-update-first",
      "heading": "Which of your first 100 posts should you update first? A content refresh prioritization framework",
      "paragraphs": [
        "Google's official troubleshooting guide to [Debug Google Search Traffic Drops](https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops) emphasizes diagnosing WHY a page dropped before rewriting it—checking technical issues, seasonality, SERP layout changes, and query-level shifts inside the [Search Console Performance report](https://support.google.com/webmasters/answer/17010961). Blindly rewriting a post whose traffic dipped only because of a holiday week wastes effort and can accidentally remove sections that were still ranking.",
        "Before scoring your 100-post library, set two prerequisites: compare equal-length date windows (for example, the last 28 days vs the previous 28 days, or year-over-year for seasonal topics), and export both clicks/impressions from Search Console and signup/assist data from GA4—tying refresh work directly to your [founder marketing metrics](/blog/founder-marketing-metrics).",
        "Rank refresh candidates into four clear tiers: **Tier 1 (Factual & Commercial Urgent)** — pricing comparisons, tool alternatives, or product walkthroughs where competitor prices, UI screenshots, or platform rules changed; **Tier 2 (Striking Distance)** — high-intent posts sitting at average positions 6–18 with strong impressions but weak CTR or missing original assets; **Tier 3 (Persistent Decay)** — formerly strong guides down >25% across two consecutive 28-day windows; and **Tier 4 (Leave Alone)** — steady winners or low-intent posts where edits yield little return.",
        "If you are still deciding which clusters deserve that refresh effort first, start with your [B2B blog content strategy](/blog/b2b-blog-content-strategy) so every refreshed post supports a buyer question that matters."
      ],
      "image": {
        "src": "/landing/screens/analytics.webp",
        "alt": "GrowSeeker analytics view tracking content engagement to guide quarterly refresh priorities",
        "width": 2030,
        "height": 843,
        "caption": "Pairing Search Console query trends with real engagement and signup metrics keeps your refresh queue tied to pipeline."
      }
    },
    {
      "id": "refresh-queue-template",
      "heading": "Copyable content refresh queue with evidence, owner, last change, and review date",
      "paragraphs": [
        "Copy the refresh queue structure below into your editorial workbook. Notice that every row requires concrete **Observed Evidence** before an editor touches a single paragraph—stopping subjective rewrites based on hunches.",
        "Assigning a named owner and an explicit next-review date prevents refreshed posts from sitting half-edited in drafts. For small founder-led teams, even updating one Tier 1 commercial guide and two Tier 2 striking-distance guides per month compounds steadily over a year, because every upgrade strengthens pages that Google and AI systems already trust and crawl regularly."
      ],
      "table": {
        "headers": [
          "Post URL (Illustrative)",
          "Priority Tier",
          "Observed Evidence (GSC / Factual)",
          "Planned Upgrade",
          "Owner",
          "Last Change",
          "Next Review"
        ],
        "rows": [
          [
            "/blog/linkedin-outreach-tools-india-pricing",
            "Tier 1 (Commercial)",
            "Competitor tier prices changed; strong commercial intent",
            "Re-verify official vendor prices, update 'Prices checked' note, refresh comparison table",
            "Founder / Content Lead",
            "2027-01-01",
            "2027-02-01"
          ],
          [
            "/blog/linkedin-follow-ups-stop-on-reply",
            "Tier 2 (Striking Distance)",
            "High impressions, low CTR (avg pos ~9–12 in GSC sample)",
            "Tighten SEO title & meta, sharpen 50-word Quick Answer, add clearer workflow table",
            "Content Editor",
            "2026-12-31",
            "2027-01-28"
          ],
          [
            "/blog/how-to-find-clients-on-linkedin",
            "Tier 3 (Decay)",
            "Two consecutive 28-day click declines on core queries",
            "Add fresh worked example, update screenshots, add 2 internal links from newer guides",
            "Content Editor",
            "2026-12-26",
            "2027-01-23"
          ],
          [
            "/blog/linkedin-utm-tracking",
            "Tier 4 (Monitor)",
            "Recently published; still gathering initial 28-day baseline",
            "No edits yet; verify Bing & Google indexing only",
            "SEO Lead",
            "2026-12-06",
            "2027-01-05"
          ]
        ]
      }
    },
    {
      "id": "what-a-real-refresh-includes",
      "heading": "What counts as a substantive refresh (vs cosmetic date-bumping)",
      "paragraphs": [
        "Swapping two adjectives and bumping a date stamp does nothing for readers or search engines. A substantive refresh fixes the specific gap revealed by your evidence: tightening a rambling intro, replacing vague advice with a concrete copyable template or worked table, verifying external citations, updating outdated screenshots, and adding contextual internal links to newer cluster posts (see [orphan page audit](/blog/orphan-page-audit)).",
        "One exception: if a post's traffic dropped across the board because a competitor published a far clearer interactive calculator or definitive benchmark, do not just add 300 words of filler. Upgrade the core original asset inside the post—such as adding a real worked formula table, annotated screenshots, or verified step-by-step teardown—so the page genuinely earns clicks again."
      ],
      "bullets": [
        "Check query mismatch first: Open GSC Queries for that single URL—are people arriving for a slightly different sub-question your H2s barely mention?",
        "Upgrade the original asset: Add a concrete template, comparison table, or worked example that an AI summary cannot replace.",
        "Re-verify every link and screenshot: Fix dead external citations, outdated UI captures, and missing links to newer posts in the same cluster.",
        "Measure 28 days later: Log pre-refresh and post-refresh clicks, impressions, and signups using identical 28-day windows."
      ]
    },
    {
      "id": "should-i-change-the-published-date",
      "heading": "Should I change the published date when I refresh a post?",
      "paragraphs": [
        "Keep the original `published` date intact and update the `updated` (last modified) date ONLY when you have made meaningful, reader-visible improvements—such as updating verified pricing, rewriting outdated platform steps, adding a new worked example or table, or fixing broken workflows.",
        "Never bump a date stamp after fixing a single typo or tweaking a meta description. Honest `updated` timestamps build trust with returning B2B buyers and keep your structured data (`datePublished` vs `dateModified`) accurate.",
        "Document each substantive change in a one-line changelog note inside your tracker (for example, 'Updated pricing table and added worked example — 2026-12-03'). When you pull the next 28-day Search Console comparison, that changelog lets you connect exact edits to real query and CTR movement rather than guessing what helped."
      ]
    }
  ],
  "faq": [
    [
      "Should I change the published date?",
      "Keep the original published date and update only the 'updated' (dateModified) field—and only after making substantive improvements like refreshed pricing, new examples, or updated platform steps, never for minor typo fixes."
    ],
    [
      "How many posts should a small SaaS team refresh each month?",
      "Refreshing 3 to 5 high-priority posts per month thoroughly beats rushing 20 shallow edits. Focus on Tier 1 commercial pages and Tier 2 striking-distance posts first."
    ],
    [
      "How long should I wait after refreshing a post before judging results?",
      "Give a refreshed post at least one full 28-day window after recrawling before evaluating clicks, impressions, and AI citations against its pre-refresh baseline."
    ]
  ],
  "cta": {
    "heading": "Use the audit to select a post to refresh",
    "body": "Once you upgrade a high-priority guide, turn its freshest takeaway into a scheduled LinkedIn post and X thread inside GrowSeeker so buyers see your updated resource immediately.",
    "label": "Start free on GrowSeeker",
    "href": "/signup"
  }
};

export default post;
