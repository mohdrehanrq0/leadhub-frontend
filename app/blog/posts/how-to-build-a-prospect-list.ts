import type { Post } from './types';

const post: Post = {
  "slug": "how-to-build-a-prospect-list",
  "title": "How to Build a Prospect List for B2B Sales Without Buying One",
  "category": "LinkedIn prospecting",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-18",
  "updated": "2026-12-18",
  "primaryKeyword": "how to build a prospect list",
  "description": "Learn how to build a prospect list from scratch without buying stale databases. Set ICP rules, pick clean sources, deduplicate fields and keep lists fresh.",
  "cover": {
    "src": "/landing/screens/prospects.webp",
    "alt": "GrowSeeker prospect list interface showing organized B2B contacts grouped by target segment",
    "width": 2030,
    "height": 1014
  },
  "intro": "Knowing how to build a prospect list from scratch is one of the highest-leverage habits in B2B sales. Bought spreadsheets look tempting because they hand you 5,000 rows in five minutes, yet half the roles are outdated, the contacts have no shared context and every competitor bought the exact same file. A hand-built list of 100 verified buyers outperforms 5,000 stale names.",
  "answer": "To build a B2B prospect list without buying one, lock in one narrow ICP, pull contacts from high-signal sources like LinkedIn search and your existing 1st-degree connections, capture only seven essential fields per lead, deduplicate by profile URL and company, and prune inactive records every two weeks.",
  "example": [
    "Bought list row: John D. | Manager | Acme Corp | info@acmecorp.com (no context, role changed 9 months ago).",
    "Hand-built row: John Davis | Head of Growth | Acme Cloud (35 ppl) | linkedin.com/in/johndavis | Trigger: Hiring 1st content lead | Segment: UK SaaS Q1."
  ],
  "sections": [
    {
      "id": "icp-rules",
      "heading": "What ICP rules come first when learning how to build a prospect list?",
      "paragraphs": [
        "Every clean prospect list starts with a written one-paragraph definition of who belongs on it — and who does not. Without clear inclusion rules, list building turns into random bookmarking where founders, interns and agencies all land in the same sheet.",
        "Define four concrete boundaries: target industry, employee headcount band, buyer geography and decision-maker title group. Add one relevance trigger (such as hiring, recent product release or active LinkedIn posting) so everyone on the list shares a natural conversation starter.",
        "Keep each list small and focused on one segment. Three separate lists of 40 leads — one for UK agencies, one for US SaaS founders and one for UAE ecommerce leads — produce dramatically clearer messaging than one giant 120-row mixed list. For targeting ideas, see [how to find clients on LinkedIn](/blog/how-to-find-clients-on-linkedin)."
      ],
      "bullets": [
        "One segment per list: never mix two completely different offers or geographies in one campaign.",
        "Cap batch size: build 30 to 50 fresh leads per week rather than 1,000 leads that go stale before you message them.",
        "Log one plain-English relevance note per row so your outreach never sounds generic."
      ]
    },
    {
      "id": "clean-sources",
      "heading": "Which prospect sources beat purchased lead databases?",
      "paragraphs": [
        "Public, self-updated sources stay far fresher than static CSV brokers because people update their own job titles when they change roles. On LinkedIn, start with your existing 1st-degree connections, then layer in filtered 2nd-degree People searches, Company People tabs and recent niche post commenters.",
        "Outside LinkedIn, company websites, conference speaker rosters, SaaS partner directories and industry communities give you verified company names that you can cross-check on LinkedIn in seconds. You can also explore buyer-research workflows from [LinkedIn Sales Solutions](https://business.linkedin.com/sales-solutions).",
        "Use exact Boolean queries to keep search results clean — our guide to [LinkedIn Boolean search examples](/blog/linkedin-boolean-search-examples) has 15 copy-and-paste strings you can reuse weekly."
      ],
      "table": {
        "headers": [
          "Source",
          "Freshness",
          "Best use case",
          "Verification step"
        ],
        "rows": [
          [
            "Existing 1st-degree LinkedIn network",
            "High",
            "Warm re-engagement & referrals",
            "Confirm current title and past DM history"
          ],
          [
            "LinkedIn People + Title Boolean search",
            "High",
            "Repeatable weekly cold lists",
            "Check recent activity and company size"
          ],
          [
            "LinkedIn Posts search (Past week)",
            "Very High",
            "Active buyers expressing pain",
            "Read the full post before adding to list"
          ],
          [
            "Partner & agency directories",
            "Medium-High",
            "Account-first lists by tech stack",
            "Match company founders on LinkedIn"
          ]
        ]
      }
    },
    {
      "id": "essential-fields",
      "heading": "Which fields should every prospect list track?",
      "paragraphs": [
        "Overbuilt spreadsheets with 25 columns slow down prospecting so much that people stop updating them by week two. Stick to seven practical columns that directly help you personalize a message and track status.",
        "Track: Full Name, LinkedIn Profile URL (your unique key), Current Title, Company Name, Segment/List Name, Relevance Note (one concrete observation), and Current Stage (Shortlisted, Invited, Connected, Replied, Closed/Skip). Only capture a visible email address if the contact publicly shares it on LinkedIn and you have a legitimate reason to keep it.",
        "Here is a fictional worked example for a B2B video editor building a weekly list of podcasting SaaS founders: row one logs \"Meera Nair | linkedin.com/in/meeranair | Co-Founder | CloudMetrics | SaaS-Podcasts | Launched weekly founder video series on Tuesday | Shortlisted.\" Everything needed for a sharp note sits in one glance."
      ],
      "quote": "If a column does not help you decide whether to message someone, what to say, or when to follow up, delete the column."
    },
    {
      "id": "deduplication",
      "heading": "How do you deduplicate and avoid messaging the same person twice?",
      "paragraphs": [
        "Nothing damages credibility faster than sending a fresh cold pitch to someone you already spoke with three months ago — or messaging two co-founders at the same 8-person company with identical copy on the same morning.",
        "Use the normalized LinkedIn profile URL (stripped of tracking parameters and trailing slashes) as your unique identifier, and check the Company column before launching any outreach batch. If you work with a co-founder or small agency team, keep one shared workspace instead of private local CSVs.",
        "In GrowSeeker, syncing your LinkedIn connections and saving prospects into organized lists keeps your contacts in one searchable place, making it easy to spot who is already a 1st-degree connection before starting an invite campaign. Pair this with our guide on [LinkedIn connection management](/blog/linkedin-connection-management)."
      ],
      "image": {
        "src": "/landing/screens/connections.webp",
        "alt": "GrowSeeker connections view displaying synced LinkedIn contacts to prevent duplicate outreach",
        "width": 2030,
        "height": 1040,
        "caption": "Check synced LinkedIn connections before adding new prospects to an invite list."
      }
    },
    {
      "id": "maintenance",
      "heading": "How often should you clean and refresh a B2B prospect list?",
      "paragraphs": [
        "B2B job titles, budgets and priorities shift constantly. A prospect list left untouched for 90 days turns stale just like a bought database.",
        "Schedule a 15-minute Friday hygiene check: archive people who clearly opted out or said no, tag \"not now — revisit in Q2\" contacts separately, remove inactive profiles that never accepted a connection request after 30 days, and add 30 fresh leads for next Monday.",
        "When you treat list maintenance as a tiny weekly habit rather than a quarterly rescue project, your reply rates stay steady and your outreach remains compliant with [LinkedIn's User Agreement](https://www.linkedin.com/legal/user-agreement)."
      ]
    }
  ],
  "faq": [
    [
      "How many leads should be on a beginner's B2B prospect list?",
      "Start with 30 to 50 tightly verified leads per week. A small, researched list lets you test your positioning quickly and adjust your angle before burning through a large market."
    ],
    [
      "Why is buying a B2B lead list usually a bad idea for LinkedIn outreach?",
      "Purchased lists frequently contain outdated roles, inaccurate company sizes and zero context about why someone would care today. Messaging unverified lists lowers acceptance rates and risks spam reports."
    ],
    [
      "Should I include email addresses in a LinkedIn prospect list?",
      "Only if you actually plan to use them compliantly and the person makes their email visible. For pure LinkedIn outreach, the profile URL, current role, company and a one-line relevance note are all you need."
    ],
    [
      "How do I avoid messaging two people at the same company at once?",
      "Sort or filter your prospect list by Company Name before launching outreach. Pick the single clearest decision-maker first; only reach out to a second stakeholder if the first one directs you there or never responds after your sequence ends."
    ]
  ],
  "cta": {
    "heading": "Build and organize clean LinkedIn prospect lists",
    "body": "Sync your connections, group verified prospects into focused lists and track follow-ups in GrowSeeker Free (₹0 forever).",
    "label": "Start free →",
    "href": "/signup"
  },
  "tags": [
    "LinkedIn prospecting",
    "how to build a prospect list",
    "LinkedIn"
  ]
};

export default post;
