import type { Post } from './types';

const post: Post = {
  "slug": "connect-chatgpt-claude-linkedin-x-mcp",
  "title": "How to Connect ChatGPT or Claude to LinkedIn and X to Research and Schedule Posts",
  "category": "AI & content research",
  "author": "Mohd Rehan Qureshi",
  "published": "2026-12-29",
  "updated": "2026-12-29",
  "primaryKeyword": "LinkedIn MCP server",
  "description": "Connect ChatGPT or Claude to LinkedIn and X using GrowSeeker's hosted MCP server to research creator patterns, draft posts, and schedule cleanly.",
  "cover": {
    "src": "/blog/connect-chatgpt-claude-linkedin-x-mcp/cover.webp",
    "alt": "Editorial cover showing ChatGPT and Claude connected via hosted MCP to GrowSeeker for LinkedIn and X scheduling",
    "width": 1200,
    "height": 630
  },
  "intro": "If you already draft ideas inside ChatGPT or Claude, copying text back and forth into a browser scheduler feels archaic. A hosted LinkedIn MCP server (Model Context Protocol) lets your AI assistant talk directly to your publishing workspace—so you can inspect your creator research, pull draft ideas, and queue LinkedIn or X posts from the same chat window, while keeping human approval over what actually goes live.",
  "answer": "To connect ChatGPT or Claude to LinkedIn and X via MCP, copy your hosted MCP endpoint and credentials from GrowSeeker Settings, add the server inside Claude or ChatGPT's MCP connector settings, and prompt your assistant to review research notes, draft posts, or queue scheduled posts (50 MCP calls/month on Free; 2,000/month on Pro).",
  "example": [
    "Copy-pasting five drafts from Claude into a scheduler tab, fixing line breaks, and forgetting the X version.",
    "Asking Claude via GrowSeeker's hosted MCP to review your saved hooks, draft a LinkedIn post + X thread, and schedule them."
  ],
  "sections": [
    {
      "id": "what-is-mcp",
      "heading": "What is MCP, and why use a hosted MCP server instead of running one locally?",
      "paragraphs": [
        "Model Context Protocol (MCP) is an open standard that lets AI assistants like Claude and ChatGPT call external tools safely using structured actions instead of fragile browser scraping. With an MCP connection, your assistant can read your workspace context and trigger real scheduling or research calls.",
        "Many open-source LinkedIn MCP projects require cloning a GitHub repo, managing Node environments, and keeping a local terminal running on your laptop. [GrowSeeker's hosted MCP](/) removes that setup friction: the server is already hosted for you, with 50 MCP calls/month included on the Free plan (₹0 forever) and 2,000 MCP calls/month on Pro (₹499/month India, $9/month international)."
      ],
      "image": {
        "src": "/blog/connect-chatgpt-claude-linkedin-x-mcp/mcp-architecture.webp",
        "alt": "Architecture diagram showing ChatGPT or Claude connecting via GrowSeeker hosted MCP to LinkedIn and X scheduling",
        "width": 1200,
        "height": 675,
        "caption": "How GrowSeeker's hosted MCP bridges ChatGPT or Claude to your LinkedIn and X workspace without local server setup."
      }
    },
    {
      "id": "setup-steps",
      "heading": "How do you connect GrowSeeker's hosted MCP to Claude or ChatGPT?",
      "paragraphs": [
        "Connecting takes less than five minutes once your GrowSeeker account and Chrome extension are active:"
      ],
      "bullets": [
        "Step 1: Open GrowSeeker Settings and locate the hosted MCP section to generate your personal MCP server URL and token.",
        "Step 2: In Claude (Desktop or Web connectors) or ChatGPT (MCP/connector settings), add a new remote MCP server and paste your GrowSeeker endpoint.",
        "Step 3: Authorize the connection and verify that GrowSeeker's tools appear in your assistant's tool list.",
        "Step 4: Run a read-only test prompt first (such as listing upcoming scheduled posts or checking Research Studio notes) before asking the assistant to create drafts or schedule posts."
      ],
      "image": {
        "src": "/blog/connect-chatgpt-claude-linkedin-x-mcp/settings.webp",
        "alt": "GrowSeeker Settings page showing API, Gemini key, and hosted MCP configuration options",
        "width": 2030,
        "height": 1020,
        "caption": "Configuring hosted MCP access and optional Gemini API keys inside GrowSeeker Settings."
      }
    },
    {
      "id": "worked-example",
      "heading": "Three practical MCP prompts for founders (with human review built in)",
      "paragraphs": [
        "The golden rule of using AI assistants with MCP is to keep yourself as the editor. Ask the assistant to draft, format, and queue for review—never tell it to blast unreviewed posts or spammy outreach."
      ],
      "quote": "Prompt 1 (Research → Outline):\n'Use GrowSeeker to look at the last 10 posts from my tracked Research Studio creators. List 3 recurring buyer questions they haven't answered clearly, and propose 3 original post outlines for my web agency.'\n\nPrompt 2 (Draft → Schedule LinkedIn + X):\n'Take my rough notes below and write one concise LinkedIn post (under 180 words) plus a 5-tweet X thread. Show me both first. Once I approve, schedule the LinkedIn post for Thursday 2:00 PM IST and the X thread for Thursday 6:30 PM IST via GrowSeeker.'\n\nPrompt 3 (Weekly Queue Check):\n'Check my scheduled LinkedIn and X queue in GrowSeeker for next week and tell me which days are still open.'"
    },
    {
      "id": "limits-and-safety",
      "heading": "What are the limits and guardrails to keep in mind?",
      "paragraphs": [
        "First, keep an eye on your monthly call budget: GrowSeeker Free includes 50 MCP calls/month (plenty to test weekly drafting and scheduling), while Pro raises that to 2,000 calls/month. Second, remember that GrowSeeker's LinkedIn actions still rely on your Chrome extension session staying open and signed in.",
        "Prefer using Gemini directly inside GrowSeeker without setting up MCP at all? Read [how to use your own Gemini API key for LinkedIn and X content](/blog/gemini-api-key-linkedin-x-content). And if you are repurposing posts into X threads, see [how to turn one LinkedIn post into an X thread](/blog/repurpose-linkedin-post-into-x-thread)."
      ]
    },
    {
      "id": "best-practices-mcp",
      "heading": "What makes an MCP-assisted publishing workflow stay authentic?",
      "paragraphs": [
        "Connecting Claude or ChatGPT via MCP makes drafting and scheduling dramatically faster—which also creates a temptation to publish generic, high-volume filler. Resist that temptation. Use MCP to remove copy-paste friction, not to remove your own perspective.",
        "Keep a short 'founder voice & real examples' note in your Claude project or ChatGPT instructions listing your real audience, your honest product trade-offs, and phrases you never use. Always ask the assistant to present drafts for your approval before calling GrowSeeker's scheduling action, and reserve 10 minutes each morning to answer real human comments yourself."
      ]
    }
  ],
  "faq": [
    [
      "How many hosted MCP calls are included in GrowSeeker?",
      "GrowSeeker Free (₹0 forever) includes 50 hosted MCP calls per month, and GrowSeeker Pro (₹499/month India, $9/month international) includes 2,000 MCP calls per month."
    ],
    [
      "Do I need to run Docker or a local Node server to use GrowSeeker MCP?",
      "No. GrowSeeker provides a hosted MCP server, so you connect directly from Claude or ChatGPT without maintaining local server processes."
    ],
    [
      "Will ChatGPT or Claude publish posts automatically without my permission?",
      "Only if you explicitly instruct it to. Best practice is to prompt your assistant to show the draft for approval before calling the scheduling tool."
    ],
    [
      "Can I also use my own Gemini API key inside GrowSeeker?",
      "Yes. GrowSeeker lets you bring your own Gemini API key for built-in AI features—or use the entire workspace without AI at all."
    ]
  ],
  "cta": {
    "heading": "Connect Claude or ChatGPT to your LinkedIn & X workspace",
    "body": "Try 50 hosted MCP calls per month on GrowSeeker Free (₹0 forever)—no local server setup needed.",
    "label": "Start free →",
    "href": "/signup"
  },
  "tags": [
    "AI & content research",
    "LinkedIn MCP server",
    "LinkedIn",
    "X"
  ]
};

export default post;
