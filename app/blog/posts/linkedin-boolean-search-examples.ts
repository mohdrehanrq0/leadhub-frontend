import type { Post } from './types';

const post: Post = {
  "slug": "linkedin-boolean-search-examples",
  "title": "15 LinkedIn Boolean Search Examples for B2B Sales and Prospecting",
  "category": "LinkedIn prospecting",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-18",
  "updated": "2026-12-18",
  "primaryKeyword": "LinkedIn Boolean search examples",
  "description": "Copy 15 practical LinkedIn Boolean search examples for B2B sales. Master AND, OR, NOT, quotes and role exclusions to build cleaner prospect lists fast.",
  "cover": {
    "src": "/landing/screens/connections.webp",
    "alt": "GrowSeeker LinkedIn contacts screen organized after targeted Boolean prospect searches",
    "width": 2030,
    "height": 1040
  },
  "intro": "Good LinkedIn Boolean search examples save hours of manual scrolling because they tell LinkedIn exactly which roles to include and which lookalikes to leave out. Whether you sell SaaS, agency retainers or freelance consulting, a five-second Boolean string turns messy search results into a clean shortlist of decision-makers.",
  "answer": "LinkedIn Boolean search uses five rules — quotes for exact phrases, AND, OR, NOT in uppercase, and parentheses to group logic — inside the search bar or Title filter. Combining role synonyms with smart NOT exclusions removes interns, agencies and job seekers so you only review genuine B2B buyers.",
  "example": [
    "Messy query: VP Sales SaaS (misses Head of Sales, includes former VPs and sales recruiters).",
    "Clean Boolean query: (\"VP Sales\" OR \"VP of Sales\" OR \"Head of Sales\") AND \"SaaS\" NOT \"Recruiter\" NOT \"Former\""
  ],
  "sections": [
    {
      "id": "operators",
      "heading": "How do LinkedIn Boolean search operators work?",
      "paragraphs": [
        "LinkedIn follows a strict order of operations: quotation marks first, parentheses second, NOT third, AND fourth, and OR last. If you write operators in lowercase (like \"or\" instead of \"OR\"), LinkedIn treats them as ordinary words and your query breaks.",
        "Wrap any multi-word title such as \"Managing Director\" or \"Head of Marketing\" in straight double quotation marks. Without quotes, LinkedIn matches profiles containing \"Managing\" in one job and \"Director\" in another. Always use parentheses whenever you mix OR with AND so LinkedIn groups your synonyms properly.",
        "For official search guidance, check the [LinkedIn Help Center](https://www.linkedin.com/help/linkedin/). Pair these strings with Location and Connection degree filters from our [LinkedIn search filters](/blog/linkedin-search-filters) guide."
      ],
      "table": {
        "headers": [
          "Operator",
          "What it does",
          "Correct syntax",
          "Common mistake"
        ],
        "rows": [
          [
            "\" \" (Quotes)",
            "Matches an exact multi-word phrase",
            "\"Product Manager\"",
            "Using curly smart quotes pasted from a doc"
          ],
          [
            "OR",
            "Matches either term (broadens)",
            "\"Founder\" OR \"Co-Founder\"",
            "Writing lowercase 'or'"
          ],
          [
            "AND",
            "Requires both terms (narrows)",
            "\"SaaS\" AND \"B2B\"",
            "Over-stacking too many AND terms and getting 0 hits"
          ],
          [
            "NOT",
            "Excludes unwanted words",
            "NOT \"Intern\" NOT \"Agency\"",
            "Using a minus sign (-) instead of NOT"
          ],
          [
            "( ) Parentheses",
            "Groups logic cleanly",
            "(\"CEO\" OR \"Founder\") AND \"Fintech\"",
            "Mixing AND and OR without parentheses"
          ]
        ]
      }
    },
    {
      "id": "role-examples",
      "heading": "Which LinkedIn Boolean search examples work best for B2B decision-makers?",
      "paragraphs": [
        "Below are 15 copy-and-paste LinkedIn Boolean search examples grouped by common B2B buyer personas. Paste the role portion into All Filters -> Keywords -> Title, or paste the full string into the top People search bar alongside your target Location and Industry.",
        "Notice how each query covers the two or three ways real people write the same job title — for instance, founders often write \"Co-Founder\", \"Founder\", or \"CEO\", while agency leaders use \"Managing Director\", \"Partner\", or \"Agency Owner\"."
      ],
      "bullets": [
        "1. SaaS founders: (\"Founder\" OR \"Co-Founder\" OR \"CEO\") AND (\"SaaS\" OR \"B2B Software\") NOT \"Advisor\" NOT \"Investor\"",
        "2. Agency owners: (\"Founder\" OR \"Managing Director\" OR \"Owner\") AND (\"Agency\" OR \"Studio\") NOT \"Recruiting\" NOT \"Staffing\"",
        "3. B2B marketing leaders: (\"Head of Marketing\" OR \"VP Marketing\" OR \"CMO\") AND \"B2B\" NOT \"Fractional\" NOT \"Consultant\"",
        "4. Demand gen & growth: (\"Head of Growth\" OR \"Demand Generation\" OR \"Growth Marketing\") AND \"SaaS\" NOT \"Intern\"",
        "5. Sales leaders: (\"VP Sales\" OR \"VP of Sales\" OR \"Head of Sales\" OR \"CRO\") AND \"B2B\" NOT \"Recruiter\"",
        "6. Ecommerce founders: (\"Founder\" OR \"CEO\" OR \"Head of Ecommerce\") AND (\"Shopify\" OR \"D2C\" OR \"DTC\") NOT \"Agency\"",
        "7. Product leaders: (\"Head of Product\" OR \"VP Product\" OR \"CPO\") AND (\"B2B\" OR \"Fintech\") NOT \"Intern\" NOT \"Associate\"",
        "8. Engineering & CTOs: (\"CTO\" OR \"VP Engineering\" OR \"Head of Engineering\") AND (\"SaaS\" OR \"AI\") NOT \"Recruiter\"",
        "9. RevOps & Sales Ops: (\"RevOps\" OR \"Revenue Operations\" OR \"Sales Operations\") AND (\"Head\" OR \"Director\" OR \"Manager\") NOT \"Intern\"",
        "10. Content & SEO leads: (\"Head of Content\" OR \"Content Marketing Manager\" OR \"SEO Lead\") AND \"B2B\" NOT \"Freelance\"",
        "11. HR & People ops: (\"Head of People\" OR \"VP People\" OR \"HR Director\") AND (\"Remote\" OR \"Tech\") NOT \"Agency\"",
        "12. Finance leaders: (\"CFO\" OR \"VP Finance\" OR \"Head of Finance\") AND (\"SaaS\" OR \"Startup\") NOT \"Fractional\"",
        "13. IT & Security buyers: (\"CISO\" OR \"Head of IT\" OR \"VP Information Security\") NOT \"Consultant\" NOT \"Sales\"",
        "14. Operations leaders: (\"COO\" OR \"Head of Operations\" OR \"VP Operations\") AND (\"Logistics\" OR \"Ecommerce\") NOT \"Assistant\"",
        "15. Posts search for active buyers: (\"looking for\" OR \"recommend\" OR \"recommendations\") AND (\"Webflow\" OR \"SEO agency\" OR \"copywriter\") NOT \"hiring full-time\""
      ]
    },
    {
      "id": "exclusions",
      "heading": "How do NOT exclusions keep your prospect list clean?",
      "paragraphs": [
        "The NOT operator is what separates an amateur query from a laser-focused list. Every industry has noisy neighbors who share your buyers' keywords — recruiters, agencies, coaches, students, interns and former employees.",
        "Run your base query first, scan the first 15 results, and note the top three unwanted titles that appear. Add NOT \"Recruiter\" NOT \"Consultant\" NOT \"Student\" and re-run. Usually two or three exclusions clean up the entire result set.",
        "Avoid excluding too aggressively on your first pass. For example, adding NOT \"Agency\" when searching for \"Marketing Director\" could accidentally hide a great in-house buyer who worked at an agency ten years ago if you run the query in the main search bar instead of the Title field."
      ]
    },
    {
      "id": "worked-example",
      "heading": "How do you refine a Boolean query step by step?",
      "paragraphs": [
        "Consider a fictional UK B2B SEO consultant looking for SaaS marketing leaders. Attempt one — typing Marketing SaaS — returns over 100,000 profiles including interns, agencies and job seekers.",
        "Attempt two narrows the Title field to (\"Head of Marketing\" OR \"VP Marketing\" OR \"Head of Growth\") and sets Location to United Kingdom and Industry to Software Development. Results drop to a few hundred, but fractional consultants still appear.",
        "Attempt three adds NOT \"Fractional\" NOT \"Freelance\" NOT \"Agency\" to the Title field. Now almost every profile on page one is a real in-house buyer ready to shortlist. Next, read [how to build a prospect list](/blog/how-to-build-a-prospect-list) to turn those search hits into a clean, deduplicated working queue, or revisit [how to find clients on LinkedIn](/blog/how-to-find-clients-on-linkedin)."
      ],
      "quote": "Test -> Scan top 10 results -> Add 1–3 NOT exclusions -> Save the working search URL -> Shortlist only verified matches."
    },
    {
      "id": "saving-prospects",
      "heading": "How should you save prospects after running a Boolean search?",
      "paragraphs": [
        "LinkedIn caps free searches and can change result ordering between sessions, so do not leave qualified buyers sitting in browser tabs. As you review a clean Boolean search, save verified decision-makers straight into a named prospect list grouped by the exact query angle.",
        "In GrowSeeker, you can save prospects into dedicated lists while browsing LinkedIn with the Chrome extension, sync and filter existing connections without repeating searches, and launch respectful invite and follow-up campaigns that stop automatically when someone replies.",
        "Keep your Boolean library in a simple note with three columns: ICP segment, Title query, and last-used date. Reusing proven strings cuts weekly list-building time to under 30 minutes."
      ],
      "image": {
        "src": "/landing/screens/prospects.webp",
        "alt": "GrowSeeker prospects list showing B2B contacts saved from targeted LinkedIn Boolean searches",
        "width": 2030,
        "height": 1014,
        "caption": "Save verified profiles from your best Boolean strings directly into segmented prospect lists."
      }
    }
  ],
  "faq": [
    [
      "Why did my LinkedIn Boolean search return zero results?",
      "The most common causes are curly quotation marks pasted from a word processor, too many AND operators stacked together, or a missing parenthesis. Switch to straight quotes, simplify to two groups, and test again."
    ],
    [
      "Is there a limit to how many Boolean operators LinkedIn accepts?",
      "Yes, overly long strings with too many OR/NOT clauses can get truncated or behave unpredictably on free LinkedIn search. Keep each query concise — around 3 to 6 operators — and split broad personas into two clean searches."
    ],
    [
      "Should I put Boolean strings in the main search bar or the Title filter?",
      "Put job title Boolean logic in All Filters -> Keywords -> Title so LinkedIn checks only the person's current role. Use the main search bar only when you also want to match industry words in their About section or headline."
    ],
    [
      "Can I use Boolean search to find LinkedIn posts from buyers?",
      "Yes. Paste a Boolean string into the main search bar, click Posts, and filter by Past week. Queries combining (\"looking for\" OR \"recommend\") with your service category often surface high-intent buyers."
    ]
  ],
  "cta": {
    "heading": "Turn clean Boolean searches into organized prospect lists",
    "body": "Save verified LinkedIn leads into lists and run stop-on-reply follow-up campaigns from GrowSeeker Free (₹0 forever, no card needed).",
    "label": "Start free →",
    "href": "/signup"
  },
  "tags": [
    "LinkedIn prospecting",
    "LinkedIn Boolean search examples",
    "LinkedIn"
  ]
};

export default post;
