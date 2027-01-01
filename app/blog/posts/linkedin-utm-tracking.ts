import type { Post } from './types';

const post: Post = {
  "slug": "linkedin-utm-tracking",
  "title": "LinkedIn UTM Tracking: How Do You Separate Profile Clicks From Post Clicks in GA4?",
  "description": "Set up clean LinkedIn UTM tracking in GA4 to separate profile, page, and post clicks. Includes five copyable GrowSeeker URLs and a naming dictionary.",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-06",
  "updated": "2026-12-06",
  "category": "Articles and SEO",
  "primaryKeyword": "LinkedIn UTM tracking",
  "tags": [
    "Articles and SEO",
    "LinkedIn UTM tracking",
    "LinkedIn"
  ],
  "cover": {
    "src": "/landing/screens/analytics.webp",
    "alt": "GrowSeeker analytics dashboard tracking post performance and audience engagement across channels",
    "width": 2030,
    "height": 843
  },
  "intro": "When GA4 lumps all your LinkedIn traffic into a single referral bucket, you cannot tell whether signups came from your founder profile link, your company page button, a specific feed post, or a direct message. Clean LinkedIn UTM tracking fixes that blind spot in ten minutes—without needing a complex attribution platform—so you can see which placements actually bring qualified buyers.",
  "answer": "To separate profile clicks from post clicks in GA4 with LinkedIn UTM tracking, keep utm_source=linkedin and utm_medium=social consistent across every link, then assign distinct utm_content values for profile, company page, featured slot, post, and DM placements. Always click and verify the final redirected URL before publishing.",
  "example": [
    "Using inconsistent tags like utm_source=LinkedIn, utm_source=li, and utm_medium=organic_post across different team members, which splits GA4 reports into messy duplicate rows.",
    "Standardizing on lowercase utm_source=linkedin and utm_medium=social, distinguishing placements via utm_content, and reviewing clicks alongside founder marketing metrics."
  ],
  "sections": [
    {
      "id": "separate-profile-and-post-clicks",
      "heading": "How do you separate profile clicks from post clicks in GA4 with LinkedIn UTM tracking?",
      "paragraphs": [
        "Google's official documentation on [URL builders: Collect campaign data with custom URLs](https://support.google.com/analytics/answer/10917952) outlines five standard parameters, and three of them do 90% of the work for B2B LinkedIn teams: utm_source, utm_medium, and utm_campaign, paired with utm_content for placement-level separation. As discussed in the Google Analytics community thread on [utm_campaign_content](https://support.google.com/analytics/thread/262228215/utm-campaign-content), GA4 surfaces utm_content under the Session manual ad content dimension (or First user manual ad content), which lets you break down traffic by exact link location without fracturing your channel groupings.",
        "Before rolling out tags across your team, verify two prerequisites: GA4 must be installed and firing on your destination pages, and your site's redirects (for example, trailing slashes or www-to-apex redirects) must preserve query strings. If a redirect strips query parameters, GA4 will fall back to generic referral or direct traffic.",
        "The rule is simple: lock utm_source to linkedin and utm_medium to social so GA4 consistently classifies the visit under Organic Social. Then use utm_content to encode the exact surface—such as founder_profile_link, company_page_button, or post_2026_12_utm_guide. That fits directly into a disciplined [content distribution strategy](/blog/content-distribution-strategy)."
      ],
      "image": {
        "src": "/landing/screens/analytics.webp",
        "alt": "GrowSeeker analytics view showing publishing metrics that pair with GA4 UTM traffic data",
        "width": 2030,
        "height": 843,
        "caption": "Pairing platform engagement data with clean GA4 UTM tags shows which posts drive actual visits, not just impressions."
      }
    },
    {
      "id": "five-copyable-urls-and-dictionary",
      "heading": "Five copyable GrowSeeker URLs and a reusable UTM naming dictionary",
      "paragraphs": [
        "Copy the five example URLs below and swap the path or slug for your own destination page. Every tag is strictly lowercase with underscores so GA4 never splits LinkedIn and linkedin into two separate rows.",
        "Notice how every URL in the table keeps utm_source=linkedin and utm_medium=social identical while changing only utm_campaign and utm_content. That small discipline prevents the most common GA4 reporting failure: fragmented channel rows where LinkedIn traffic splits across Organic Social, Referral, and Unassigned. When a founder, marketer, and contractor all pull from the same five-row reference table, you can open one GA4 report at the end of the month and immediately compare whether profile visitors or individual post readers convert better."
      ],
      "table": {
        "headers": [
          "Placement",
          "Copyable Example URL",
          "What It Measures in GA4"
        ],
        "rows": [
          [
            "Founder profile top link",
            "https://growseeker.com/?utm_source=linkedin&utm_medium=social&utm_campaign=always_on&utm_content=founder_profile_link",
            "Curiosity clicks from your personal profile header"
          ],
          [
            "Founder Featured card",
            "https://growseeker.com/tools?utm_source=linkedin&utm_medium=social&utm_campaign=always_on&utm_content=founder_featured_tools",
            "High-intent clicks from your Featured section"
          ],
          [
            "Company Page website button",
            "https://growseeker.com/?utm_source=linkedin&utm_medium=social&utm_campaign=always_on&utm_content=company_page_button",
            "Visits originating from your LinkedIn Company Page"
          ],
          [
            "Specific feed post link",
            "https://growseeker.com/blog/linkedin-utm-tracking?utm_source=linkedin&utm_medium=social&utm_campaign=blog_distribution&utm_content=post_utm_guide",
            "Readers clicking a specific article promotion post"
          ],
          [
            "Comment-keyword DM resource",
            "https://growseeker.com/blog/linkedin-prospecting-spreadsheet-template?utm_source=linkedin&utm_medium=social&utm_campaign=resource_dm&utm_content=dm_prospecting_sheet",
            "Traffic from resource links sent after a comment reply"
          ]
        ]
      }
    },
    {
      "id": "naming-dictionary",
      "heading": "Standard UTM naming dictionary for B2B LinkedIn teams",
      "paragraphs": [
        "Share this compact naming dictionary with everyone who publishes from a founder profile or company page. One exception to tagging every link: never put UTM parameters on internal links inside your own website, because clicking an internal UTM link starts a new GA4 session and overwrites the original acquisition source.",
        "Keep a single shared spreadsheet—your UTM log—listing the date, destination URL, exact utm_campaign, exact utm_content, and where the link was placed. That takes thirty seconds per post and stops two teammates from inventing slightly different labels like post-utm and utm_post for the same article. Over a 90-day publishing window, a clean log turns messy social referral counts into a clear map of which topics and placements actually bring qualified visitors to your pricing and signup pages."
      ],
      "table": {
        "headers": [
          "Parameter",
          "Allowed Values (Examples)",
          "Rule to Enforce"
        ],
        "rows": [
          [
            "utm_source",
            "linkedin",
            "Always lowercase; never use li, LinkedIn, or linkedin.com"
          ],
          [
            "utm_medium",
            "social (organic) or paid_social (ads)",
            "Keep organic posts as social so GA4 Organic Social grouping stays clean"
          ],
          [
            "utm_campaign",
            "always_on, blog_distribution, resource_dm, product_launch",
            "Group by initiative, not by individual post date"
          ],
          [
            "utm_content",
            "founder_profile_link, company_page_button, post_<slug>, dm_<asset>",
            "Differentiate exact clickable placement so profile vs post stays separate"
          ]
        ]
      }
    },
    {
      "id": "test-and-read-in-ga4",
      "heading": "How do you test UTM links and avoid broken attribution?",
      "paragraphs": [
        "Before you paste a tagged URL into your LinkedIn profile or post, open it in an incognito browser window and watch the address bar after the page finishes loading. Confirm that every utm_ parameter survived any redirect. Then open GA4 Realtime and verify that your test session registers under source linkedin and medium social.",
        "Once traffic flows, review your numbers alongside [founder marketing metrics](/blog/founder-marketing-metrics) and [track LinkedIn leads and replies without a CRM](/blog/track-linkedin-leads-replies-without-crm). Remember that GA4 only captures direct clicks—many B2B buyers read a post on mobile and search your brand name later on desktop, so treat UTM clicks as a directional floor rather than the full story.",
        "If your team also runs comment-keyword resource offers—where readers comment a keyword and receive a link by direct message—always assign a dedicated utm_content value such as dm_prospecting_sheet. Comparing dm_* traffic against post_* traffic in GA4 shows whether people who raise their hand in comments read deeper and sign up at a higher rate than passive feed scrollers, without relying on vanity impression counts."
      ],
      "bullets": [
        "Check redirect survival: Test every new URL in a private window to ensure query strings are not stripped.",
        "Avoid spaces and uppercase letters: Use underscores only; GA4 is case-sensitive.",
        "Do not use third-party shorteners blindly: LinkedIn already shortens long URLs with lnkd.in, and extra redirect hops can occasionally drop parameters or hurt trust."
      ]
    }
  ],
  "faq": [
    [
      "Do I need different campaign names?",
      "No. Use a small set of stable utm_campaign values—such as always_on for profile links and blog_distribution for feed posts—and rely on utm_content to distinguish profile clicks from individual post clicks."
    ],
    [
      "Where do I find utm_content inside GA4?",
      "In GA4, go to Reports -> Acquisition -> Traffic acquisition, set the primary dimension to Session source / medium, and add a secondary dimension for Session manual ad content."
    ],
    [
      "Does LinkedIn's lnkd.in shortener strip UTM parameters?",
      "No, lnkd.in redirects preserve query parameters, provided your own website does not strip query strings during a trailing-slash or HTTP-to-HTTPS redirect."
    ]
  ],
  "cta": {
    "heading": "Compare your results with campaign replies in GrowSeeker",
    "body": "Clicks tell half the story. Pair your GA4 UTM tracking with GrowSeeker's Campaign Inbox and publishing workspace to see which LinkedIn posts and follow-ups actually turn into real buyer replies.",
    "label": "Start free on GrowSeeker",
    "href": "/signup"
  }
};

export default post;
