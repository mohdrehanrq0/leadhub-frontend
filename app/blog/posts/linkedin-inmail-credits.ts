import type { Post } from './types';

const post: Post = {
  "slug": "linkedin-inmail-credits",
  "title": "LinkedIn InMail Credits: Why Did Your InMail Credit Balance Change?",
  "description": "Reconcile LinkedIn InMail credits when your balance shifts unexpectedly. Includes a dated credit ledger example, renewal rules, and reply-credit checks.",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-04",
  "updated": "2026-12-04",
  "category": "LinkedIn outreach",
  "primaryKeyword": "LinkedIn InMail credits",
  "tags": [
    "LinkedIn outreach",
    "LinkedIn InMail credits",
    "LinkedIn"
  ],
  "cover": {
    "src": "/landing/screens/campaigns.webp",
    "alt": "GrowSeeker campaigns dashboard managing LinkedIn connection invites and direct follow-up steps",
    "width": 2030,
    "height": 901
  },
  "intro": "Sales reps and founders often log into LinkedIn mid-month and wonder why their InMail count dropped—or why a credit did not return after a prospect replied. Because LinkedIn InMail credits follow specific monthly renewal dates, rollover caps, and reply-window rules that vary by subscription tier, relying on a rough mental estimate almost always causes confusion. A simple dated ledger makes every single credit change easy to trace.",
  "answer": "To explain why your LinkedIn InMail credits balance changed, reconcile your specific plan's monthly allowance, exact billing renewal date, send dates, rollover cap, and qualifying reply dates against LinkedIn's current credit policy. Avoid assuming a universal monthly allowance because allowances and caps depend on your active subscription tier.",
  "example": [
    "Assuming every Sales Navigator or Premium account gets the exact same rollover and wondering why five unused credits disappeared on the billing anniversary.",
    "Maintaining a simple dated credit ledger tied to your billing cycle, checking eligible reply windows, and comparing InMail costs against LinkedIn outreach tools for small businesses."
  ],
  "sections": [
    {
      "id": "why-inmail-balance-changed",
      "heading": "Why did your LinkedIn InMail credits balance change?",
      "paragraphs": [
        "LinkedIn's official documentation on [InMail message credits and renewal process](https://www.linkedin.com/help/linkedin/answer/a543698) and how to [view your total available InMail Message credits](https://www.linkedin.com/help/linkedin/answer/a543685) explains the four mechanics that move your balance up or down: your monthly subscription renewal grant, sends to non-Open Profile 2nd/3rd-degree members, credits returned when a recipient responds within the eligible window, and rollover expiration caps.",
        "Before auditing your balance, check two prerequisites: verify which exact paid plan you hold (Premium Career, Premium Business, Sales Navigator Core/Advanced, or Recruiter) and note the exact calendar day of the month your billing cycle resets. Credits do not reset on the 1st of the month unless your billing anniversary happens to fall on the 1st.",
        "Two details catch teams off guard most often: first, messaging an Open Profile member does not consume a credit, so sends and credit deductions do not always match 1-to-1; second, unused credits only accumulate up to your plan's maximum rollover cap, meaning credits above that ceiling expire quietly on renewal day."
      ],
      "image": {
        "src": "/landing/screens/campaigns.webp",
        "alt": "GrowSeeker campaign workflow focusing on connection requests and first-degree messages without burning InMail credits",
        "width": 2030,
        "height": 901,
        "caption": "Many B2B teams save InMail credits for executive edge cases and run daily outreach through connection invites and first-degree messages."
      }
    },
    {
      "id": "dated-credit-ledger-example",
      "heading": "Worked example: a dated LinkedIn InMail credit ledger",
      "paragraphs": [
        "Below is an illustrative ledger (clearly labeled as a hypothetical example using fictional entries and a sample 50-credit monthly grant—check your own LinkedIn billing page for your exact plan allowance and rollover ceiling). Logging sends and replies in five columns explains every balance jump in seconds.",
        "Keeping this ledger in a simple spreadsheet or Notion table takes less than two minutes per week, yet it eliminates the frustration of guessing whether LinkedIn miscounted your balance. Whenever a rep sends an InMail, log the date, recipient company, whether Open Profile applied, and the 90-day reply cutoff date so you can audit credit returns accurately before your next monthly renewal."
      ],
      "table": {
        "headers": [
          "Date (Example)",
          "Event",
          "Credit Delta",
          "Running Balance",
          "Reconciliation Note"
        ],
        "rows": [
          [
            "2026-11-15",
            "Monthly billing renewal (sample tier)",
            "+50",
            "50",
            "Renewal happens on billing anniversary, not the 1st"
          ],
          [
            "2026-11-16",
            "Sent 4 InMails to non-Open Profiles",
            "-4",
            "46",
            "Standard 1 credit deducted per sent InMail"
          ],
          [
            "2026-11-17",
            "Sent 2 InMails to Open Profile members",
            "0",
            "46",
            "Open Profile messages do not consume credits"
          ],
          [
            "2026-11-19",
            "Prospect A accepted & replied within 90 days",
            "+1",
            "47",
            "Qualifying response returns 1 credit to balance"
          ],
          [
            "2026-11-22",
            "Prospect B declined politely via InMail",
            "+1",
            "48",
            "Even a polite decline counts as an eligible reply under LinkedIn rules"
          ],
          [
            "2026-11-28",
            "Sent 3 InMails; 0 replies yet",
            "-3",
            "45",
            "Pending; credits remain deducted unless recipients respond in window"
          ],
          [
            "2026-12-15",
            "Next renewal (assuming sample 150 cap)",
            "+50",
            "95",
            "No cap hit yet; verify your own plan's max accumulation limit"
          ]
        ]
      }
    },
    {
      "id": "when-inmail-is-worth-using",
      "heading": "How to decide when to spend an InMail credit vs a normal connection invite",
      "paragraphs": [
        "Because InMail credits are scarce and tied to paid subscriptions, reserving them for high-value prospects who rarely accept cold connection requests—or whose inbox is Open Profile—protects your budget. For day-to-day outreach, a relevant connection request followed by a concise first-degree message typically scales cleaner and costs zero credits, as outlined in [LinkedIn outreach tools for small businesses](/blog/linkedin-outreach-tools-for-small-businesses).",
        "One exception: if a time-sensitive event (such as an upcoming conference or a freshly announced funding round) requires reaching a senior VP who has locked connection requests behind email verification, spending a single well-researched InMail credit makes complete sense. Track both channels separately when calculating your [LinkedIn outreach reply rate](/blog/linkedin-outreach-reply-rate) so you can see whether paid InMails actually beat standard connection threads for your ICP."
      ],
      "bullets": [
        "Check Open Profile status first: Look for the Open Profile badge before counting a send against your monthly budget.",
        "Write for mobile previews: Keep the subject line under 45 characters and the opening two sentences specific to the buyer's role so they reply—earning your credit back.",
        "Audit rollover before renewal day: If you are approaching your plan's rollover cap, send targeted InMails to top-tier accounts before unused credits expire."
      ]
    },
    {
      "id": "which-replies-qualify-for-credit",
      "heading": "Which replies qualify for a returned InMail credit?",
      "paragraphs": [
        "According to LinkedIn's [InMail message credits and renewal process](https://www.linkedin.com/help/linkedin/answer/a543698), when a recipient responds to your InMail—whether they accept and reply positively or click to decline—within the eligible response window (typically 90 days of sending), LinkedIn credits one InMail back to your account. Pending messages that are never answered, and messages you send as follow-ups inside an already-open thread, do not generate extra credits.",
        "Also note that credits cannot be banked indefinitely beyond your plan's stated maximum, and canceling or downgrading your subscription affects remaining credits according to LinkedIn's billing terms—always check your current credit total on the official LinkedIn credit balance page before changing plans.",
        "If your team runs outbound across several reps, review your collective InMail reply rates once a month alongside standard connection-request acceptance rates. When a specific ICP segment responds at a higher rate to a short connection note plus a first-degree follow-up, shift volume away from scarce paid InMails and reserve those credits for executive buyers whose profiles restrict standard invitations."
      ]
    }
  ],
  "faq": [
    [
      "Which replies qualify for a credit?",
      "A direct response from the recipient—either an acceptance with a reply or a polite decline—within LinkedIn's eligible response window (typically 90 days) returns one InMail credit. Unanswered messages do not return credits."
    ],
    [
      "Do Open Profile InMails use my LinkedIn InMail credits?",
      "No. Messaging a member who has enabled Open Profile does not deduct from your monthly InMail credit balance."
    ],
    [
      "Why did some of my unused InMail credits disappear on renewal day?",
      "LinkedIn caps how many unused credits can roll over based on your specific subscription tier. Any credits above your plan's accumulation cap expire when your new monthly cycle renews."
    ]
  ],
  "cta": {
    "heading": "Organize qualified contacts in a prospect list",
    "body": "Build focused prospect lists in GrowSeeker, run LinkedIn connection invites and first-degree follow-ups that stop automatically on reply, and save your paid InMail credits for edge cases.",
    "label": "Start free on GrowSeeker",
    "href": "/signup"
  }
};

export default post;
