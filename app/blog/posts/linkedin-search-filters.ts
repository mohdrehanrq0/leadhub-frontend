import type { Post } from './types';

const post: Post = {
  "slug": "linkedin-search-filters",
  "title": "How to Use LinkedIn Search Filters for B2B Prospecting",
  "category": "LinkedIn prospecting",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-26",
  "updated": "2026-12-26",
  "primaryKeyword": "LinkedIn search filters",
  "description": "Master LinkedIn search filters for B2B prospecting. Learn People, Company and Posts filters, clean Boolean combinations and free search limits to watch.",
  "cover": {
    "src": "/landing/screens/prospects.webp",
    "alt": "GrowSeeker prospects screen showing filtered LinkedIn decision-makers saved into B2B lists",
    "width": 2030,
    "height": 1014
  },
  "intro": "Typing a job title into LinkedIn's top bar and scrolling through thousands of mixed results is the fastest way to burn an afternoon. When you learn how LinkedIn search filters work together — People, Company, Posts and simple Boolean logic — you can turn a noisy directory into a sharp list of 40 decision-makers in ten minutes.",
  "answer": "Use LinkedIn search filters in layers: pick People search, restrict Connections to 2nd-degree first, filter by Location and Industry, then refine the Title field with Boolean operators (AND, OR, NOT) inside quotes. Switch to Posts search filtered by Past Week to find buyers discussing active problems.",
  "example": [
    "Unfiltered search: typing Marketing Agency into the main bar (mixes interns, jobs, posts and agencies worldwide).",
    "Filtered search: People -> 2nd connections -> Location: United Kingdom -> Title: \"Founder\" OR \"Managing Director\" -> Industry: Marketing Services."
  ],
  "sections": [
    {
      "id": "people-filters",
      "heading": "Which People LinkedIn search filters matter most for B2B buyers?",
      "paragraphs": [
        "Click the search bar, press Enter, choose People, and open \"All filters\" on the right. Most B2B sellers only need five filters inside this panel to get remarkably clean lists: Connections, Locations, Current company, Industry, and Keywords -> Title.",
        "Start with 2nd-degree connections before expanding to 3rd-degree. Shared connections act as subtle social proof when someone previews your invite. Next, set Locations to the exact markets you serve — for instance, United States, United Kingdom or United Arab Emirates — so timezone and budget expectations match.",
        "Always place role terms in the Title field under Keywords rather than the main search bar. The main search bar scans a person's entire profile history, including roles they held six years ago or skills they barely use, whereas the Title filter targets their current position. Official search documentation is also available in the [LinkedIn Help Center](https://www.linkedin.com/help/linkedin/)."
      ],
      "table": {
        "headers": [
          "People filter",
          "What it narrows",
          "Practical tip",
          "Common trap"
        ],
        "rows": [
          [
            "Connections (1st / 2nd / 3rd)",
            "Relationship distance",
            "Work 1st and 2nd degree first for higher trust",
            "Ignoring 1st-degree connections you already have"
          ],
          [
            "Locations",
            "City, region or country",
            "Filter by buyer market, not just your own city",
            "Setting too narrow a city for remote SaaS buyers"
          ],
          [
            "Industry",
            "Company vertical",
            "Pair with Title to separate SaaS from agencies",
            "Relying on industry alone without checking company site"
          ],
          [
            "Keywords -> Title",
            "Current job title",
            "Use quotes and OR for role synonyms",
            "Putting titles in the top bar and pulling past roles"
          ]
        ]
      }
    },
    {
      "id": "company-filters",
      "heading": "How do Company and Posts filters uncover better prospects?",
      "paragraphs": [
        "People search works best when you already know the job title. Company search works better when you want to filter by organization first. Choose Companies, filter by Location and Company size (such as 11–50 or 51–200 employees), open a matching company page, and click the People tab to see the exact leadership team.",
        "Posts search is LinkedIn's most underrated filter for finding active demand. Type a buyer phrase such as \"looking for a Webflow agency\" or \"migrating from HubSpot\", select Posts, and set Date posted to \"Past week\" and Sort by \"Latest.\" You immediately see people expressing need in their own words.",
        "For deeper outreach planning once you spot those buyers, see [how to find clients on LinkedIn](/blog/how-to-find-clients-on-linkedin) and [LinkedIn Boolean search examples](/blog/linkedin-boolean-search-examples)."
      ],
      "bullets": [
        "Company size filter: quickly removes solo hobbies and 10,000-person enterprises.",
        "Posts -> Date posted (Past 24h / Past week): surfaces fresh conversations while they are still open.",
        "Posts -> Author industry or Posted by 1st connections: spots warm network opportunities fast."
      ]
    },
    {
      "id": "boolean-basics",
      "heading": "How do you combine Boolean operators inside LinkedIn search filters?",
      "paragraphs": [
        "Boolean operators turn rigid filters into flexible queries. LinkedIn supports five elements: quotation marks for exact phrases, AND to require both terms, OR to allow synonyms, NOT to exclude mismatches, and parentheses to group logic. Operators must be written in ALL CAPS.",
        "Here is a worked example for a fictional B2B design studio targeting SaaS founders and product leads while excluding interns and job seekers:",
        "Test your query, scan the first 10 results, and add a NOT term for any repeating mismatch you see — such as NOT \"Recruiter\" or NOT \"Student.\" Two minutes of tuning eliminates 80% of irrelevant profiles."
      ],
      "quote": "(\"Founder\" OR \"Co-Founder\" OR \"Head of Product\") AND (\"SaaS\" OR \"B2B\") NOT \"Intern\" NOT \"Freelance\""
    },
    {
      "id": "limitations",
      "heading": "What are the limitations of free LinkedIn search filters?",
      "paragraphs": [
        "Free LinkedIn accounts face two practical boundaries: the monthly commercial use limit (which hides full search results after heavy browsing in a single month) and a 1,000-result display cap per search (100 pages of 10 results). Neither limit should stop a focused B2B seller.",
        "To stay well under the commercial use limit, run tighter searches that return 50 to 200 highly relevant profiles instead of paging through 60 pages of broad results. Save qualified prospects into your own organized workspace as you go so you never repeat the same search twice.",
        "With GrowSeeker, you can sync and filter your existing LinkedIn connections locally inside your workspace and save verified prospects into clean lists via the Chrome extension while browsing LinkedIn normally. Check [LinkedIn Sales Solutions](https://business.linkedin.com/sales-solutions) if your team later needs Sales Navigator's advanced headcount-growth and department filters.",
        "For a closer look at this, read our guide to [Sales Navigator saved searches](/blog/sales-navigator-saved-searches).",
        "If this applies to you, our walkthrough on [Sales Navigator lead vs account search](/blog/sales-navigator-lead-vs-account-search) covers the details."
      ],
      "image": {
        "src": "/landing/screens/connections.webp",
        "alt": "GrowSeeker connections filter view helping search and segment existing LinkedIn contacts",
        "width": 2030,
        "height": 1040,
        "caption": "Filter your synced LinkedIn connections without burning through LinkedIn's monthly search allowance."
      }
    },
    {
      "id": "saving-workflow",
      "heading": "How do you turn filtered search results into a clean outreach list?",
      "paragraphs": [
        "Never treat raw search results as a ready-to-send campaign. Even the cleanest filter includes outdated titles, inactive profiles and consultants pretending to be full-time executives.",
        "Open each promising profile in a new tab, verify their current role and company website, and add only the verified matches to a named prospect list. Aim to save 20 to 30 strong profiles per session, then move straight to outreach while the context is fresh.",
        "Bookmark your best-performing search URLs in a browser folder labeled by ICP segment. Re-opening a saved search URL once a week with a fresh eye takes seconds and keeps your pipeline steady."
      ]
    }
  ],
  "faq": [
    [
      "Why do LinkedIn search filters still show people who do not match my title?",
      "This usually happens when the title is typed into the main top search bar instead of the dedicated Title box under All Filters, or when multi-word titles are not wrapped in quotation marks."
    ],
    [
      "Do Boolean operators work on a free LinkedIn account?",
      "Yes. Quotation marks, AND, OR, NOT and parentheses all work on free LinkedIn accounts inside the main search bar and the Keywords -> Title and Company fields, provided the operators are capitalized."
    ],
    [
      "How do I avoid hitting LinkedIn's monthly commercial use limit?",
      "Use tighter filters so each search returns a small, accurate pool, stop clicking through dozens of irrelevant pages, and save qualified contacts into a prospect list once rather than re-searching the same people every week."
    ],
    [
      "What is the best filter for finding prospects who are active on LinkedIn?",
      "Use Posts search with Date posted set to Past week, or check the Activity section on profiles returned by People search. Profiles with recent posts or comments are far more likely to see and answer your message."
    ]
  ],
  "cta": {
    "heading": "Save your filtered LinkedIn prospects in one clean workspace",
    "body": "Organize synced connections and verified search prospects into lists ready for stop-on-reply follow-ups on GrowSeeker Free (₹0 forever).",
    "label": "Start free →",
    "href": "/signup"
  },
  "tags": [
    "LinkedIn prospecting",
    "LinkedIn search filters",
    "LinkedIn"
  ]
};

export default post;
