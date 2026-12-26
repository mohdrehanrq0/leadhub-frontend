'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { getApiBaseUrl } from '@/lib/api-base';
import {
  SettingsCard,
  SettingsPanel,
  settingsBtnSecondary,
} from '@/components/settings/primitives';
import {
  IconBook,
  IconBrandGithub,
  IconBrandOpenai,
  IconCheck,
  IconCode,
  IconCopy,
  IconKey,
  IconLink,
  IconPlugConnected,
  IconRobot,
  IconShieldCheck,
  IconSparkles,
  IconTerminal2,
} from '@tabler/icons-react';

type GuidePlatform = 'claude' | 'grok' | 'chatgpt' | 'cursor';

const PRODUCTION_MCP_URL = 'https://api.growseeker.com/mcp';
const CLAUDE_PLUGIN_REPO_URL = 'https://github.com/mohdrehanrq0/leadhub-claude-plugin';
const CLAUDE_PLUGIN_REPO_SLUG = 'mohdrehanrq0/leadhub-claude-plugin';

const READ_TOOLS = [
  { name: 'list_posts', desc: 'List LinkedIn posts and articles filtered by status, tab, search query, or date range.' },
  { name: 'get_post', desc: 'Fetch full details and content for a specific post or article.' },
  { name: 'list_scheduled_posts', desc: 'View upcoming scheduled posts in your content calendar.' },
  { name: 'get_post_analytics', desc: 'Check post metrics and publishing status.' },
  { name: 'list_articles', desc: 'Browse draft and published LinkedIn articles.' },
  { name: 'get_media_guidelines', desc: 'Read image, video, and carousel upload rules.' },
];

const WRITE_TOOLS = [
  { name: 'create_post', desc: 'Create a new LinkedIn post draft in your workspace.' },
  { name: 'update_post', desc: 'Edit an existing draft or scheduled post.' },
  { name: 'schedule_post', desc: 'Schedule a post for a specific date and time.' },
  { name: 'cancel_schedule', desc: 'Move a scheduled post back to drafts.' },
  { name: 'create_article / update_article', desc: 'Draft or edit long-form LinkedIn articles.' },
  { name: 'delete_article', desc: 'Permanently delete a LinkedIn article (destructive).' },
  { name: 'upload_media', desc: 'Attach an image or document from a public HTTPS URL.' },
];

function CopyBox({ label, value, mono = true }: { label?: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(label ? `Copied ${label}` : 'Copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  return (
    <div className="min-w-0">
      {label ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-settings-muted">
            {label}
          </span>
        </div>
      ) : null}
      <div className="flex items-start gap-2 rounded-xl border border-settings-line bg-settings-canvas px-3.5 py-2.5">
        <pre
          className={`min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-all text-xs leading-5 text-settings-ink ${
            mono ? 'font-mono' : 'font-sans'
          }`}
        >
          {value}
        </pre>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-settings-line bg-settings-surface px-2.5 text-xs font-medium text-settings-ink transition hover:bg-settings-soft"
        >
          {copied ? <IconCheck className="h-3.5 w-3.5 text-emerald-600" /> : <IconCopy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}

function StepList({ steps }: { steps: Array<{ title: string; detail: React.ReactNode }> }) {
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li key={step.title} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-settings-mid text-xs font-semibold text-settings-accent">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1 text-sm leading-6 text-settings-muted">
            <p className="font-semibold text-settings-ink">{step.title}</p>
            <div className="mt-0.5">{step.detail}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function SettingsDocsPage() {
  const [platform, setPlatform] = useState<GuidePlatform>('claude');

  const mcpUrl = useMemo(() => {
    const base = getApiBaseUrl();
    if (base.startsWith('https://')) {
      return `${base}/mcp`;
    }
    return PRODUCTION_MCP_URL;
  }, []);

  const grokApiSnippet = useMemo(
    () =>
      JSON.stringify(
        {
          model: 'grok-4',
          input: 'List my latest 5 LinkedIn drafts in GrowSeeker.',
          tools: [
            {
              type: 'mcp',
              server_url: mcpUrl,
              server_label: 'leadhub',
              authorization: 'Bearer lh_your_service_api_key',
            },
          ],
        },
        null,
        2,
      ),
    [mcpUrl],
  );

  const cursorConfigSnippet = useMemo(
    () =>
      JSON.stringify(
        {
          mcpServers: {
            leadhub: {
              url: mcpUrl,
            },
          },
        },
        null,
        2,
      ),
    [mcpUrl],
  );

  const claudeDesktopLocalSnippet = useMemo(
    () =>
      JSON.stringify(
        {
          mcpServers: {
            'leadhub-content': {
              command: 'node',
              args: ['/path/to/leadhub-mcp/dist/index.js'],
              env: {
                LEADHUB_BASE_URL: mcpUrl.replace(/\/mcp$/, ''),
                LEADHUB_API_KEY: 'lh_your_service_api_key',
              },
            },
          },
        },
        null,
        2,
      ),
    [mcpUrl],
  );

  const platformTabs: Array<{ id: GuidePlatform; label: string; badge: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'claude', label: 'Claude', badge: 'OAuth / Plugin', icon: IconSparkles },
    { id: 'grok', label: 'Grok Bot', badge: 'API Key', icon: IconRobot },
    { id: 'chatgpt', label: 'ChatGPT', badge: 'OAuth Plugin', icon: IconBrandOpenai },
    { id: 'cursor', label: 'Cursor', badge: 'OAuth', icon: IconTerminal2 },
  ];

  return (
    <SettingsPanel wide>
      {/* Overview / Endpoint Card */}
      <SettingsCard
        title="GrowSeeker MCP Server"
        description="Connect your GrowSeeker workspace to Claude, Grok Bot, ChatGPT, or Cursor using the hosted Model Context Protocol (MCP) server."
        icon={IconPlugConnected}
        actions={
          <Link href="/dashboard/settings/developer-api" className={settingsBtnSecondary}>
            <IconKey className="h-4 w-4" />
            Manage API Keys
          </Link>
        }
      >
        <div className="space-y-4">
          <CopyBox label="Hosted MCP Server URL (Streamable HTTP)" value={mcpUrl} />

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-settings-line bg-settings-canvas p-3.5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-settings-muted">
                One-Click OAuth 2.1
              </p>
              <p className="mt-1 text-sm text-settings-ink">
                Used by <strong>Claude</strong>, <strong>ChatGPT</strong>, and <strong>Cursor</strong>. Sign in with your GrowSeeker account and pick a workspace.
              </p>
            </div>
            <div className="rounded-xl border border-settings-line bg-settings-canvas p-3.5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-settings-muted">
                Static Bearer API Key
              </p>
              <p className="mt-1 text-sm text-settings-ink">
                Used by <strong>Grok Bot</strong>, the <strong>xAI API</strong>, and custom scripts. Uses an <code className="rounded bg-settings-soft px-1 py-0.5 text-xs">lh_...</code> key from Developer API.
              </p>
            </div>
            <div className="rounded-xl border border-settings-line bg-settings-canvas p-3.5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-settings-muted">
                No Local Install Needed
              </p>
              <p className="mt-1 text-sm text-settings-ink">
                Runs directly on GrowSeeker Cloud over HTTPS. Draft, edit, and schedule LinkedIn posts and articles from any supported AI client.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-settings-line bg-settings-canvas p-3.5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-settings-muted">
              Content Research tools (shipped)
            </p>
            <p className="mt-1 text-sm text-settings-ink">
              <code className="text-xs">get_content_project</code>,{' '}
              <code className="text-xs">list_tracked_creators</code>,{' '}
              <code className="text-xs">get_creator_recent_posts</code>,{' '}
              <code className="text-xs">get_brand_context</code>,{' '}
              <code className="text-xs">list_content_opportunities</code>,{' '}
              <code className="text-xs">save_content_opportunity</code>, plus convenience{' '}
              <code className="text-xs">prepare_content_creation_context</code> /{' '}
              <code className="text-xs">draft_linkedin_from_research</code>. Discover tools from the host — do not invent names. Download the Research Studio <strong>Content Pack</strong> for Claude/ChatGPT project setup.
            </p>
          </div>
        </div>
      </SettingsCard>

      {/* Platform Switcher */}
      <div className="flex flex-wrap gap-2">
        {platformTabs.map((tab) => {
          const Icon = tab.icon;
          const active = platform === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPlatform(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? 'border-settings-accent bg-settings-surface text-settings-accent shadow-sm ring-1 ring-settings-mid'
                  : 'border-settings-line bg-settings-surface/60 text-settings-muted hover:bg-settings-surface hover:text-settings-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                  active ? 'bg-settings-mid text-settings-accent' : 'bg-settings-canvas text-settings-faint'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* CLAUDE GUIDE */}
      {platform === 'claude' ? (
        <div className="space-y-5">
          <SettingsCard
            title="Method 1: Claude Custom MCP Connector (URL)"
            description="Fastest one-click setup in Claude Web or Claude Desktop using OAuth sign-in."
            icon={IconLink}
          >
            <StepList
              steps={[
                {
                  title: 'Open Connectors in Claude',
                  detail: (
                    <p>
                      Go to <strong>Claude Settings → Connectors</strong> and click <strong>Add custom connector</strong>.
                    </p>
                  ),
                },
                {
                  title: 'Paste the GrowSeeker MCP URL',
                  detail: (
                    <div className="mt-2 space-y-2">
                      <p>
                        Enter <strong>GrowSeeker</strong> as the name and paste the remote MCP server URL:
                      </p>
                      <CopyBox value={mcpUrl} />
                    </div>
                  ),
                },
                {
                  title: 'Sign in with OAuth',
                  detail: (
                    <p>
                      Leave Client ID and Client Secret blank (choose <strong>Register automatically</strong> / <strong>Sign in now</strong>). Claude opens GrowSeeker in your browser — sign in, pick your workspace, and click <strong>Allow</strong>.
                    </p>
                  ),
                },
                {
                  title: 'Start using GrowSeeker in chat',
                  detail: (
                    <p>
                      Ask Claude: <em>&quot;List my scheduled LinkedIn posts in GrowSeeker&quot;</em> or <em>&quot;Draft a LinkedIn post about our new launch and save it to GrowSeeker.&quot;</em>
                    </p>
                  ),
                },
              ]}
            />
          </SettingsCard>

          <SettingsCard
            title="Method 2: GitHub Marketplace / Plugin Import (Bypass Free Custom Connector Limit)"
            description="Import the GrowSeeker plugin repository as a Claude marketplace so you get the MCP connector plus built-in LinkedIn skills."
            icon={IconBrandGithub}
          >
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">
                <strong>Why use this method?</strong> Claude&apos;s free plan limits standalone custom MCP connectors. Importing GrowSeeker as a GitHub plugin marketplace installs the MCP server together with GrowSeeker&apos;s LinkedIn skills (<code className="rounded bg-amber-100 px-1 py-0.5 text-xs">draft-linkedin-post</code>, <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">schedule-linkedin-post</code>, <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">review-scheduled-posts</code>).
              </div>

              <StepList
                steps={[
                  {
                    title: 'In Claude Web / Desktop (Plugin Marketplace)',
                    detail: (
                      <div className="mt-2 space-y-2">
                        <p>
                          Open <strong>Settings → Plugins / Marketplace</strong>, choose <strong>Add marketplace from GitHub</strong>, and paste the GrowSeeker plugin repository URL:
                        </p>
                        <CopyBox label="GitHub Marketplace URL" value={CLAUDE_PLUGIN_REPO_URL} />
                      </div>
                    ),
                  },
                  {
                    title: 'Install the GrowSeeker plugin & connect OAuth',
                    detail: (
                      <p>
                        Select <strong>GrowSeeker</strong> from the imported marketplace, click <strong>Install</strong>, and complete the GrowSeeker OAuth sign-in prompt to choose your workspace.
                      </p>
                    ),
                  },
                  {
                    title: 'Or install via Claude Code CLI',
                    detail: (
                      <div className="mt-2 space-y-2">
                        <p>If you use Claude Code in your terminal, run these two commands:</p>
                        <CopyBox
                          label="Claude Code CLI"
                          value={`claude plugin marketplace add ${CLAUDE_PLUGIN_REPO_SLUG}\nclaude plugin install leadhub@leadhub`}
                        />
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </SettingsCard>

          <SettingsCard
            title="Method 3: Claude Desktop Local Config (Advanced / Stdio)"
            description="Alternative local setup using the leadhub-mcp package and a static API key — useful for local development or custom setups."
            icon={IconCode}
          >
            <StepList
              steps={[
                {
                  title: 'Create a GrowSeeker Service API Key',
                  detail: (
                    <p>
                      Go to{' '}
                      <Link href="/dashboard/settings/developer-api" className="font-medium text-settings-accent underline">
                        Settings → Developer API
                      </Link>{' '}
                      and create a key with <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">content:read</code> and <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">content:write</code> scopes.
                    </p>
                  ),
                },
                {
                  title: 'Add to claude_desktop_config.json',
                  detail: (
                    <div className="mt-2 space-y-2">
                      <p>
                        Open <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">~/Library/Application Support/Claude/claude_desktop_config.json</code> (macOS) and add:
                      </p>
                      <CopyBox label="claude_desktop_config.json" value={claudeDesktopLocalSnippet} />
                    </div>
                  ),
                },
                {
                  title: 'Restart Claude Desktop',
                  detail: <p>Quit and reopen Claude Desktop so it loads the local MCP server.</p>,
                },
              ]}
            />
          </SettingsCard>
        </div>
      ) : null}

      {/* GROK BOT GUIDE */}
      {platform === 'grok' ? (
        <div className="space-y-5">
          <SettingsCard
            title="Connect GrowSeeker to Grok Bot (Custom Connector)"
            description="Grok connects using a static Bearer API key instead of OAuth."
            icon={IconRobot}
            actions={
              <Link href="/dashboard/settings/developer-api" className={settingsBtnSecondary}>
                <IconKey className="h-4 w-4" />
                Create API Key
              </Link>
            }
          >
            <StepList
              steps={[
                {
                  title: 'Create a GrowSeeker Service API Key',
                  detail: (
                    <p>
                      Go to{' '}
                      <Link href="/dashboard/settings/developer-api" className="font-medium text-settings-accent underline">
                        Settings → Developer API
                      </Link>{' '}
                      and create a new token. Select <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">content:read</code> to let Grok read posts, and add <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">content:write</code> if Grok should create, edit, or schedule posts. Copy the <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">lh_...</code> key.
                    </p>
                  ),
                },
                {
                  title: 'Open Custom Connectors in Grok Bot',
                  detail: (
                    <p>
                      In Grok Bot, open <strong>Connect apps → Add a custom connector</strong>.
                    </p>
                  ),
                },
                {
                  title: 'Enter the MCP URL and Authorization Header',
                  detail: (
                    <div className="mt-2 space-y-2.5">
                      <CopyBox label="Server URL" value={mcpUrl} />
                      <CopyBox label="Authorization Header" value="Authorization: Bearer lh_your_service_api_key" />
                    </div>
                  ),
                },
                {
                  title: 'Save and test',
                  detail: (
                    <p>
                      Save the connector and ask Grok: <em>&quot;Show my upcoming scheduled LinkedIn posts from GrowSeeker.&quot;</em>
                    </p>
                  ),
                },
              ]}
            />
          </SettingsCard>

          <SettingsCard
            title="Connect via xAI Grok API (Responses API)"
            description="Use GrowSeeker MCP programmatically in your own Grok bot or backend."
            icon={IconCode}
          >
            <div className="space-y-3">
              <p className="text-sm text-settings-muted">
                Pass the hosted MCP URL and your <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">lh_...</code> key in the <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">tools</code> array:
              </p>
              <CopyBox label="xAI Responses API Payload" value={grokApiSnippet} />
            </div>
          </SettingsCard>
        </div>
      ) : null}

      {/* CHATGPT GUIDE */}
      {platform === 'chatgpt' ? (
        <SettingsCard
          title="Connect GrowSeeker to ChatGPT (Custom MCP Plugin)"
          description="ChatGPT supports remote MCP servers with OAuth 2.1 directly on the web."
          icon={IconBrandOpenai}
        >
          <StepList
            steps={[
              {
                title: 'Open Plugins in ChatGPT Web',
                detail: (
                  <p>
                    Go to <strong>ChatGPT on the web → Plugins</strong>, click the <strong>+</strong> button, and select <strong>Add custom MCP server</strong>.
                  </p>
                ),
              },
              {
                title: 'Configure the Connection',
                detail: (
                  <div className="mt-2 space-y-2">
                    <p>
                      Enter <strong>GrowSeeker</strong> as the name, and under <strong>Connection</strong> paste the Server URL:
                    </p>
                    <CopyBox value={mcpUrl} />
                  </div>
                ),
              },
              {
                title: 'Choose OAuth Authentication',
                detail: (
                  <p>
                    Under <strong>Authentication</strong>, select <strong>OAuth</strong>. Leave static client credentials empty — GrowSeeker supports Dynamic Client Registration (DCR) and PKCE automatically.
                  </p>
                ),
              },
              {
                title: 'Create, Sign In, and Install',
                detail: (
                  <p>
                    Review the trust prompt, check <strong>I understand and want to continue</strong>, and click <strong>Create as a plugin</strong>. Sign in to GrowSeeker and approve workspace access when redirected. Then open <strong>Personal plugins → GrowSeeker</strong> and click <strong>+</strong> to install it.
                  </p>
                ),
              },
              {
                title: 'Use GrowSeeker in any ChatGPT conversation',
                detail: (
                  <p>
                    Start a new chat, type <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">@GrowSeeker</code> in the prompt box, and ask it to list, draft, or schedule your LinkedIn posts.
                  </p>
                ),
              },
            ]}
          />
        </SettingsCard>
      ) : null}

      {/* CURSOR GUIDE */}
      {platform === 'cursor' ? (
        <SettingsCard
          title="Connect GrowSeeker to Cursor"
          description="Add the hosted MCP server to Cursor and sign in with OAuth."
          icon={IconTerminal2}
        >
          <StepList
            steps={[
              {
                title: 'Add GrowSeeker to ~/.cursor/mcp.json',
                detail: (
                  <div className="mt-2 space-y-2">
                    <p>Open Cursor Settings → MCP (or edit <code className="rounded bg-settings-canvas px-1 py-0.5 text-xs">~/.cursor/mcp.json</code>) and add:</p>
                    <CopyBox label="~/.cursor/mcp.json" value={cursorConfigSnippet} />
                  </div>
                ),
              },
              {
                title: 'Complete OAuth Sign-In',
                detail: (
                  <p>
                    Click <strong>Connect / Sign in</strong> next to <strong>leadhub</strong> in Cursor&apos;s MCP panel. Your browser opens GrowSeeker — approve access for your workspace and you&apos;re ready.
                  </p>
                ),
              },
            ]}
          />
        </SettingsCard>
      ) : null}

      {/* AVAILABLE TOOLS */}
      <SettingsCard
        title="Available MCP Tools"
        description="Tools exposed by the GrowSeeker MCP server for managing your workspace's LinkedIn content."
        icon={IconBook}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-settings-line bg-settings-canvas p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-settings-ink">Read Tools</h3>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                content:read
              </span>
            </div>
            <ul className="space-y-2 text-sm">
              {READ_TOOLS.map((tool) => (
                <li key={tool.name}>
                  <code className="font-mono text-xs font-semibold text-settings-ink">{tool.name}</code>
                  <p className="text-xs leading-5 text-settings-muted">{tool.desc}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-settings-line bg-settings-canvas p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-settings-ink">Write &amp; Schedule Tools</h3>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                content:write
              </span>
            </div>
            <ul className="space-y-2 text-sm">
              {WRITE_TOOLS.map((tool) => (
                <li key={tool.name}>
                  <code className="font-mono text-xs font-semibold text-settings-ink">{tool.name}</code>
                  <p className="text-xs leading-5 text-settings-muted">{tool.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard
        title="API usage terms & security responsibilities"
        description="Your keys, your workspace data, your compliance obligations."
        icon={IconShieldCheck}
      >
        <div className="space-y-2 text-sm text-settings-muted">
          <p>
            API and MCP access is governed by the GrowSeeker{' '}
            <Link href="/terms" className="font-medium text-settings-accent underline">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/acceptable-use" className="font-medium text-settings-accent underline">
              Acceptable Use Policy
            </Link>
            . Keep API keys secret, scope them to the minimum permissions needed, and revoke unused
            keys. You are responsible for lawful use of prospect data retrieved or submitted via the
            API.
          </p>
          <p>
            Do not attempt to bypass rate limits or credit metering. Report suspected abuse to{' '}
            <a href="mailto:legal@growseeker.com" className="font-medium text-settings-accent underline">
              legal@growseeker.com
            </a>
            .
          </p>
        </div>
      </SettingsCard>

      {/* SECURITY & TROUBLESHOOTING */}
      <SettingsCard
        title="Security & Troubleshooting"
        description="Common issues and how workspace permissions work."
        icon={IconShieldCheck}
      >
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-settings-line bg-settings-canvas p-3.5 text-sm">
            <p className="font-semibold text-settings-ink">401 Unauthorized</p>
            <p className="mt-1 text-xs leading-5 text-settings-muted">
              For Claude/ChatGPT/Cursor, reconnect the integration to refresh your OAuth session. For Grok, check that your <code className="rounded bg-settings-soft px-1">lh_...</code> key is active and prefixed with <code className="rounded bg-settings-soft px-1">Bearer </code>.
            </p>
          </div>
          <div className="rounded-xl border border-settings-line bg-settings-canvas p-3.5 text-sm">
            <p className="font-semibold text-settings-ink">403 or Read-Only Error</p>
            <p className="mt-1 text-xs leading-5 text-settings-muted">
              Your API key is missing <code className="rounded bg-settings-soft px-1">content:read</code> or <code className="rounded bg-settings-soft px-1">content:write</code>. Create a new key in Developer API with the required scopes.
            </p>
          </div>
          <div className="rounded-xl border border-settings-line bg-settings-canvas p-3.5 text-sm">
            <p className="font-semibold text-settings-ink">Revoking Access</p>
            <p className="mt-1 text-xs leading-5 text-settings-muted">
              Each connection is scoped to one workspace. Revoke an API key anytime in{' '}
              <Link href="/dashboard/settings/developer-api" className="font-medium text-settings-accent underline">
                Developer API
              </Link>{' '}
              or remove the connector in your AI client.
            </p>
          </div>
        </div>
      </SettingsCard>
    </SettingsPanel>
  );
}
