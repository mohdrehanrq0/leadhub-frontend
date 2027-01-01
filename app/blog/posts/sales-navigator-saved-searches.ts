import type { Post } from './types';

const post: Post = {
  "slug": "sales-navigator-saved-searches",
  "title": "Sales Navigator Saved Searches: How Can You Find New Buyers Without Rebuilding Filters?",
  "description": "Build tight Sales Navigator saved searches that surface real new buyers without filter noise. Includes a UK SaaS hiring search and rejection log.",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-06",
  "updated": "2026-12-06",
  "category": "LinkedIn prospecting",
  "primaryKeyword": "Sales Navigator saved searches",
  "tags": [
    "LinkedIn prospecting",
    "Sales Navigator saved searches",
    "LinkedIn"
  ],
  "cover": {
    "src": "/landing/screens/prospects.webp",
    "alt": "GrowSeeker prospect lists screen organizing filtered LinkedIn leads by campaign and buyer segment",
    "width": 2030,
    "height": 1014
  },
  "intro": "Rebuilding the same twenty search filters every Monday morning is one of the fastest ways to burn out a small sales team—and inconsistent filters lead to messy, off-ICP lists. Sales Navigator saved searches solve that by alerting you only when new people match your exact criteria, provided you scope the filters tightly and log false positives instead of blindly exporting every alert.",
  "answer": "Create Sales Navigator saved searches around one narrow buyer persona, explicit geography, and clear exclusion terms so weekly alerts surface genuine new matches instead of noise. Review every new alert against a written rejection log before saving contacts into a prospect list, and split broad searches once results exceed a manageable weekly review.",
  "example": [
    "Saving one giant search for 'Marketing OR Growth OR Founder' across Europe with 40,000 results, getting flooded with irrelevant alerts, and ignoring the notifications after week two.",
    "Saving a scoped UK SaaS hiring search with explicit title exclusions, rejecting false positives against three clear rules, and moving verified buyers into how to build a prospect list."
  ],
  "sections": [
    {
      "id": "find-new-buyers-without-rebuilding",
      "heading": "How can you find new buyers without rebuilding filters using Sales Navigator saved searches?",
      "paragraphs": [
        "LinkedIn's official guide to [save lead and account searches in Sales Navigator](https://www.linkedin.com/help/learning/answer/a102024) explains how saving a query preserves your filter stack and notifies you when new leads enter the result set—for example, when a buyer gets promoted into your target role or joins a target company. To keep those alerts accurate, review LinkedIn's [Sales Navigator lead and account search filter definitions](https://www.linkedin.com/help/sales-navigator/answer/a1461507) so you do not confuse Current Job Title with Function or Seniority.",
        "Before saving your first search, verify two prerequisites: you need an active Sales Navigator subscription, and you should already have a written ICP definition (geography, company headcount, and exact decision-maker titles). If you want a refresher on core filter logic before building saved alerts, see [LinkedIn search filters](/blog/linkedin-search-filters).",
        "A well-scoped saved search acts like a weekly buying-signal feed. Instead of scraping thousands of static profiles once a quarter, you review 15 to 40 fresh matches every week—such as new heads of marketing who recently changed jobs or companies actively hiring in your vertical—and only move verified fits into your workspace."
      ],
      "image": {
        "src": "/landing/screens/prospects.webp",
        "alt": "GrowSeeker prospect list interface showing clean buyer segmentation after filtering LinkedIn leads",
        "width": 2030,
        "height": 1014,
        "caption": "Reviewing saved search matches weekly keeps your prospect lists focused on active, high-fit buyers."
      }
    },
    {
      "id": "uk-saas-hiring-search-example",
      "heading": "Worked example: a UK SaaS hiring search and three reasons to reject a match",
      "paragraphs": [
        "Suppose you run a B2B web or product engineering agency targeting growing UK software companies. Below is an illustrative saved search setup (labeled as an example configuration) paired with a three-rule rejection log so your team stops adding lookalike profiles that will never buy.",
        "Notice why this configuration stays focused on a single geography (United Kingdom) and two adjacent headcount bands (11–50 and 51–200). Combining US, UK, and APAC in one saved search hides regional buying nuances and makes weekly alert triage slow. By keeping one saved search per region and persona, every batch of new alerts shares the same working hours, language expectations, and typical budget range—so your first connection note feels written for a real person rather than a generic list."
      ],
      "table": {
        "headers": [
          "Filter Layer",
          "Example UK SaaS Search Setting",
          "Purpose"
        ],
        "rows": [
          [
            "Geography",
            "United Kingdom",
            "Matches target timezone and contract currency"
          ],
          [
            "Industry",
            "Software Development; Technology, Information and Internet",
            "Focuses on SaaS/product firms rather than traditional IT resellers"
          ],
          [
            "Company Headcount",
            "11–50 and 51–200",
            "Large enough for agency budget, small enough for fast founder/VP decisions"
          ],
          [
            "Current Job Title (Include)",
            "\"VP of Marketing\" OR \"Head of Marketing\" OR \"Head of Growth\" OR \"Co-Founder\"",
            "Targets actual budget holders"
          ],
          [
            "Current Job Title (Exclude)",
            "NOT Intern NOT Assistant NOT Agency NOT Consultant NOT Freelance",
            "Removes non-buyers and peer agencies"
          ],
          [
            "Spotlight / Signal",
            "Changed jobs in past 90 days OR Posted on LinkedIn in past 30 days",
            "Surfaces active, reachable buyers"
          ]
        ]
      }
    },
    {
      "id": "three-reasons-to-reject-a-match",
      "heading": "Three concrete reasons to reject a saved search match (and log it)",
      "paragraphs": [
        "Even a tight saved search produces false positives because LinkedIn members self-report their company industry and titles. Keep a simple three-column false-positive log (Profile Pattern, Why Rejected, Filter Fix) and review it every Friday. One exception: do not over-exclude broad words like 'Advisor' if your target founders frequently list advisory roles alongside their main CEO title—verify their primary current role instead."
      ],
      "bullets": [
        "Rejection Reason 1 — Disguised agency or consultancy: The company lists 'Software Development' as its industry, but its LinkedIn About page says 'We build apps for clients.' Fix: Check company description before saving, and add NOT \"Agency\" NOT \"Consultancy\" to company keywords.",
        "Rejection Reason 2 — Outdated dual title: The person is still listed as 'Head of Marketing' at a UK SaaS company, but their top current role is actually a new full-time job elsewhere. Fix: Verify the Present dates on their profile before adding them to [how to build a prospect list](/blog/how-to-build-a-prospect-list).",
        "Rejection Reason 3 — Inactive ghost profile: Zero posts, zero comments, and a default avatar with fewer than 50 connections. Fix: Prioritize matches from the 'Posted on LinkedIn in past 30 days' spotlight or cross-check activity before spending an outreach slot."
      ]
    },
    {
      "id": "when-to-split-a-broad-search",
      "heading": "When should I split a broad saved search into smaller ones?",
      "paragraphs": [
        "Split a saved search whenever the total result pool exceeds roughly 1,000–1,500 leads or whenever weekly new alerts grow too large for one person to review cleanly in 20 minutes. Splitting by geography (for example, UK vs US vs UAE), by company headcount (11–50 vs 51–200), or by buyer role (Founders vs Marketing Leaders) also makes your messaging dramatically sharper—because a 15-person founder cares about speed, while a 150-person VP cares about workflow handoffs.",
        "For complex title combinations inside each split search, pair your saved searches with the operators in [LinkedIn boolean search examples](/blog/linkedin-boolean-search-examples).",
        "Finally, review your saved searches at the end of every month and archive any query that repeatedly produces off-ICP alerts despite title exclusions. Two sharp saved searches that yield 25 vetted buyers a week outperform ten noisy searches that sit unopened in your inbox. Keep the rejection log beside your list so new teammates learn your exact qualification bar on day one."
      ]
    }
  ],
  "faq": [
    [
      "When should I split a broad search?",
      "Split a saved search when total matches exceed about 1,000–1,500 leads or when weekly alerts take more than 20 minutes to vet. Splitting by geography, company size, or buyer persona keeps outreach messages specific."
    ],
    [
      "How often should I review Sales Navigator saved search alerts?",
      "Once a week is ideal for most founders and small agencies. Weekly review catches job-change and hiring signals early without turning prospecting into a daily distraction."
    ],
    [
      "Why do excluded job titles still occasionally show up?",
      "Members often hold multiple concurrent roles (such as Founder and Advisor) or put keywords in their headline that differ from their structured title field. Always spot-check the top current role before saving a prospect."
    ]
  ],
  "cta": {
    "heading": "Organize qualified contacts in a prospect list",
    "body": "Once you vet your best buyers, save and organize them into clean prospect lists inside GrowSeeker, run LinkedIn campaigns with follow-ups that stop automatically on reply, and track every conversation in one workspace.",
    "label": "Start free on GrowSeeker",
    "href": "/signup"
  }
};

export default post;
