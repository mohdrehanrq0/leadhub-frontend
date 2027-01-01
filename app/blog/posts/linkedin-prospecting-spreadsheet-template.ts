import type { Post } from './types';

const post: Post = {
  "slug": "linkedin-prospecting-spreadsheet-template",
  "title": "LinkedIn Prospecting Spreadsheet Template: Columns You Can Copy Today",
  "category": "Tools and workflows",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-07",
  "updated": "2026-12-07",
  "primaryKeyword": "LinkedIn prospecting spreadsheet template",
  "description": "Copy this LinkedIn prospecting spreadsheet template: the fields to keep, status values, follow-up dates and privacy habits that keep your list useful.",
  "cover": {
    "src": "/landing/screens/prospects.webp",
    "alt": "GrowSeeker prospects screen showing saved LinkedIn prospects organized in lists",
    "width": 2030,
    "height": 1014
  },
  "intro": "A LinkedIn prospecting spreadsheet template saves you from rebuilding the same list every Monday. The trouble is that many templates collect twenty columns nobody fills in, or none of the columns you need when it is time to follow up. A short, consistent sheet beats a detailed one you stop updating.",
  "answer": "A useful LinkedIn prospecting spreadsheet template has about ten columns: name, profile URL, role, company, source, fit note, status, last touch date, next action date and outcome. Use a fixed set of status values, give every open row a next action date, and store only information you can see and actually need.",
  "example": [
    "Overloaded sheet: 22 columns including guessed revenue, personal details and three unused scoring fields.",
    "Copy-ready sheet: 10 columns, five status values, and a next action date on every open prospect."
  ],
  "sections": [
    {
      "id": "fields",
      "heading": "Which fields belong in a LinkedIn prospecting spreadsheet template?",
      "paragraphs": [
        "Start with fields that help you decide who to contact and what to say. Anything that does not change a decision can go.",
        "Use these columns, in this order: 1) Name, 2) LinkedIn profile URL, 3) Role, 4) Company, 5) Source (search, comment, referral, event or existing connection), 6) Fit note (one line on why this person matches your buyer profile), 7) Status, 8) Last touch date, 9) Next action date, 10) Outcome or notes. Add an email column only if the address is visible to you and you have a clear reason to keep it.",
        "The fit note is the column most people skip and the one that improves messages most. Writing 'posted about slow onboarding last week' gives you a specific, respectful opening line."
      ],
      "table": {
        "headers": [
          "Column",
          "What to enter",
          "Example (fictional)"
        ],
        "rows": [
          [
            "Name",
            "Full name as shown on the profile",
            "Priya Shah"
          ],
          [
            "Profile URL",
            "Link to the LinkedIn profile",
            "linkedin.com/in/example-priya"
          ],
          [
            "Role",
            "Current title",
            "Head of Operations"
          ],
          [
            "Company",
            "Current employer",
            "Example Logistics"
          ],
          [
            "Source",
            "Where you found them",
            "Commented on my post"
          ],
          [
            "Fit note",
            "One reason they match",
            "Hiring ops coordinators"
          ],
          [
            "Status",
            "One value from your fixed list",
            "Invited"
          ],
          [
            "Last touch date",
            "Date of your latest action",
            "2026-12-07"
          ],
          [
            "Next action date",
            "When you will act again",
            "2026-12-14"
          ],
          [
            "Outcome",
            "Reply, call, not a fit, later",
            "Replied, asked for details"
          ]
        ]
      }
    },
    {
      "id": "status",
      "heading": "Which status values keep a prospecting sheet readable?",
      "paragraphs": [
        "Free-text statuses such as 'maybe later??' or 'sent something' make a sheet impossible to filter. Use a short dropdown instead: Shortlisted, Invited, Connected, Messaged, Replied, Closed.",
        "Closed needs a reason in the outcome column: booked a call, not interested, not a fit, or revisit later. That keeps your weekly review honest. If you use data validation in Google Sheets or Excel, the dropdown stops typos from splitting one status into three spellings.",
        "Sort or filter by status during your review. Everyone marked Replied gets attention first, then anyone whose next action date is today or earlier."
      ],
      "bullets": [
        "Use one status per row; never combine two stages in one cell.",
        "Move people to Closed with a reason instead of deleting them, so you can learn from patterns.",
        "Keep a separate tab for past clients and partners if you contact them differently."
      ]
    },
    {
      "id": "follow-up",
      "heading": "How do follow-up dates stop prospects from being forgotten?",
      "paragraphs": [
        "Every open row should have a next action date. When you send an invite, set the next action for the day you will check whether it was accepted. When someone connects, set the date for your first message. After a message, set a date for one polite follow-up.",
        "Space follow-ups by several business days and stop as soon as the person replies. Update the status to Replied and clear the automated next step. A follow-up that arrives after someone has already answered looks careless.",
        "If you later move follow-ups into a tool, keep the same logic. GrowSeeker LinkedIn campaigns support invites and follow-ups that stop on reply, and you can save prospects to lists after syncing and filtering your connections. See [LinkedIn outreach tracking spreadsheet](/blog/linkedin-outreach-tracking-spreadsheet) for tracking activity after messages go out, and [LinkedIn lead generation tools](/blog/linkedin-lead-generation-tools) if you are comparing options."
      ],
      "image": {
        "src": "/blog/linkedin-follow-ups-stop-on-reply/followup-timeline.webp",
        "alt": "Timeline diagram showing LinkedIn follow-ups spaced across days and stopping when a prospect replies",
        "width": 1200,
        "height": 675,
        "caption": "Give each follow-up a date, and stop the sequence as soon as the prospect replies."
      }
    },
    {
      "id": "privacy",
      "heading": "How do you keep a prospecting spreadsheet respectful of privacy and LinkedIn's rules?",
      "paragraphs": [
        "A spreadsheet is still a record of other people's information. Keep only what you need for a relevant business conversation, and avoid collecting sensitive personal details. Do not share the sheet publicly or with people who have no reason to see it.",
        "Collect information by viewing profiles yourself rather than bulk scraping. [LinkedIn's Professional Community Policies](https://www.linkedin.com/legal/professional-community-policies) and the [User Agreement](https://www.linkedin.com/legal/user-agreement) address unauthorized scraping and misuse of member data. If someone asks you to remove their details, remove them.",
        "Protect the file with normal account security, and review old rows every quarter. Prospects who went quiet months ago do not need to stay in an active list forever."
      ],
      "quote": "Store the smallest amount of prospect information that lets you send a relevant message and follow up on time."
    },
    {
      "id": "worked-example",
      "heading": "What does a filled prospecting sheet look like after one week?",
      "paragraphs": [
        "Here is a fictional example. A freelance UX researcher starts Monday with 25 shortlisted rows, each with a fit note. By Wednesday, 18 are marked Invited and 7 are Connected from earlier weeks. By Friday, 4 rows say Replied, 2 say Messaged with a next action date five business days out, and 1 is Closed as not a fit.",
        "The Friday review takes ten minutes: answer the 4 replies, check invites that are due, and shortlist next week's 25. Because every open row has a date, nothing depends on memory.",
        "Common mistakes are adding columns you never use, leaving next action dates blank, and mixing prospects with customers. A beginner should copy the ten columns, add 10 real prospects, and run one weekly review before changing the template."
      ]
    }
  ],
  "faq": [
    [
      "What should a LinkedIn prospecting spreadsheet template include?",
      "Include name, profile URL, role, company, source, a one-line fit note, status, last touch date, next action date and outcome. Add other columns only if they change who you contact or what you say."
    ],
    [
      "What are common mistakes with a prospecting spreadsheet?",
      "Using too many columns, typing statuses freely instead of using fixed values, leaving follow-up dates empty, and keeping personal details you do not need."
    ],
    [
      "How can a beginner start using a prospecting spreadsheet?",
      "Copy the ten columns, add a small batch of well-matched prospects, set a next action date on each row, and review the sheet once a week."
    ],
    [
      "When should I move from a spreadsheet to a LinkedIn workspace?",
      "Consider it when copying profiles, checking replies and remembering follow-ups takes more time than the conversations themselves. A workspace can keep lists and stop-on-reply follow-ups together."
    ]
  ],
  "cta": {
    "heading": "Keep prospect lists organized as they grow",
    "body": "Sync LinkedIn connections, filter them and save prospects to lists on GrowSeeker Free (₹0 forever, no card).",
    "label": "Start free →",
    "href": "/signup"
  },
  "tags": [
    "Tools and workflows",
    "LinkedIn prospecting spreadsheet template",
    "LinkedIn"
  ]
};

export default post;
