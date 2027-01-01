// Browser-only, opt-in capture. Never forward raw paths, URLs, request bodies or API responses.
const token = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
const region = process.env.NEXT_PUBLIC_POSTHOG_REGION || 'us';
export const enabled = Boolean(token?.startsWith('phc_') && ['us', 'eu'].includes(region));
const consentKey = 'gs_analytics_consent_v1',
  idKey = 'gs_analytics_id',
  sourceKey = 'gs_analytics_source';
export type Choice = 'yes' | 'no';
export function preference() {
  try {
    return localStorage.getItem(consentKey);
  } catch {
    return 'no';
  }
}
let lastPage = '';
export function resetAnalytics() {
  lastPage = '';
  try {
    const id = localStorage.getItem(idKey);
    localStorage.removeItem(idKey);
    localStorage.removeItem(sourceKey);
    if (id) sessionStorage.removeItem('gs_session_' + id);
  } catch {}
}
export function choose(value: Choice) {
  try {
    localStorage.setItem(consentKey, value);
    if (value === 'no') resetAnalytics();
    window.dispatchEvent(new Event('gs-consent'));
  } catch {
    /* Storage disabled: analytics remain off. */
  }
}
const pages: Record<string, string> = {
  '/': 'landing',
  '/signup': 'signup',
  '/login': 'login',
  '/verify-email': 'verification',
  '/onboarding': 'onboarding',
  '/dashboard': 'dashboard',
  '/dashboard/settings/extension': 'extension',
  '/dashboard/prospect-lists': 'prospects',
  '/dashboard/campaigns': 'campaigns',
  '/dashboard/inbox': 'campaign_inbox',
  '/dashboard/engagement': 'engagement',
  '/dashboard/content/research': 'research',
  '/dashboard/content': 'linkedin',
  '/dashboard/x-content': 'x',
  '/dashboard/settings/docs': 'mcp',
  '/dashboard/billing': 'billing',
};
const events: Record<string, string> = {
  'post /api/auth/signup': 'signup_submitted',
  'post /api/auth/verify-email-otp': 'email_verified',
  'get /api/auth/verify-email': 'email_verified',
  'post /api/auth/login': 'login_succeeded',
  'post /api/lists': 'prospect_list_created',
  'post /api/campaigns': 'campaign_created',
  'post /api/billing/subscription/start': 'checkout_started',
  'post /api/billing/subscription/cancel': 'cancellation_requested',
  'post /api/billing/coupons/redeem': 'free_pro_activated',
  'post /api/billing/coupons/preview': 'coupon_previewed',
  'post /api/linkedin-connections/import-to-list': 'connections_imported',
  'put /api/engagement/settings': 'engagement_settings_saved',
  'post /api/onboarding/complete': 'onboarding_completed',
  'post /api/leads/upload': 'leads_imported',
  'post /api/sync/apollo/import': 'leads_imported',
  'post /api/sync/apify/import': 'leads_imported',
  'post /api/leads/enrich': 'leads_enrichment_started',
  'post /api/leads/export': 'leads_exported',
  'post /api/outreach-agents': 'outreach_agent_created',
  'post /api/content/automations': 'post_automation_created',
  'get /api/content-research/studio/content-pack': 'content_pack_downloaded',
  'post /api/credits/checkout': 'credit_checkout_started',
  'post /api/credits/verify': 'credit_purchase_verified',
};
function emit(event: string, props: Record<string, unknown> = {}) {
  if (!enabled || typeof window === 'undefined' || preference() !== 'yes') return;
  try {
    let id = localStorage.getItem(idKey);
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      id = crypto.randomUUID();
      localStorage.setItem(idKey, id);
    }
    let source = localStorage.getItem(sourceKey);
    const sources = ['linkedin', 'x', 'twitter', 'substack', 'chrome', 'partner', 'direct', 'other'];
    if (!source) {
      const utm = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
      source = utm && sources.includes(utm) ? utm : utm ? 'other' : 'direct';
      localStorage.setItem(sourceKey, source);
    }
    const body = {
      api_key: token,
      distinct_id: id,
      event,
      timestamp: new Date().toISOString(),
      properties: {
        ...props,
        first_source: sources.includes(source) ? source : 'other',
        surface: 'web',
        $geoip_disable: true,
        $session_id: session(),
        $insert_id: crypto.randomUUID(),
      },
    };
    void fetch('https://' + region + '.i.posthog.com/i/v0/e/', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    }).catch(() => {});
  } catch {
    /* Optional telemetry must never interfere with a product action. */
  }
}
function session() {
  const key = 'gs_session_' + localStorage.getItem(idKey);
  const [id, at] = (sessionStorage.getItem(key) || '').split('|');
  const next = id && /^[0-9a-f-]{36}$/i.test(id) && Date.now() - Number(at) < 1800000 ? id : crypto.randomUUID();
  sessionStorage.setItem(key, next + '|' + Date.now());
  return next;
}
export function pageView(path: string) {
  if (!enabled || preference() !== 'yes') return;
  const page = Object.hasOwn(pages, path)
    ? pages[path]
    : path.startsWith('/dashboard/campaigns/')
      ? 'campaign_detail'
      : path.startsWith('/dashboard/content/')
        ? 'linkedin_editor'
        : path.startsWith('/dashboard/x-content/')
          ? 'x_editor'
          : undefined;
  if (!page) {
    lastPage = '';
    return;
  }
  if (lastPage === page) return;
  lastPage = page;
  const safePath = Object.hasOwn(pages,path) ? path : '/dashboard/' + page;
  emit('$pageview', { page, $current_url: 'https://growseeker.com' + safePath });
}
export function action(
  event:
    | 'extension_connected'
    | 'extension_connect_failed'
    | 'signup_cta_clicked'
    | 'pricing_viewed'
    | 'active_subscription_seen'
    | 'upgrade_clicked'
    | 'onboarding_completed'
    | 'brief_saved'
    | 'mcp_connection_approved',
  provider?: 'razorpay' | 'cryptomus',
) {
  emit(event, provider ? { provider } : {});
}
// Uncaught errors, for PostHog error tracking. Messages can hold user content, so only the error
// class and code locations inside our own JavaScript bundles are sent.
let reported = 0;
export function uncaughtError(error: unknown) {
  if (!(error instanceof Error) || reported >= 10 || preference() !== 'yes') return;
  reported++;
  const frames = [];
  for (const line of (error.stack || '').split('\n')) {
    const m = line.match(/^\s*(?:at (?:async )?(?:(.*?) \()?|([^@]*)@)(https?:\/\/[^\s)]+):(\d+):(\d+)\)?$/);
    if (!m || !m[3]!.startsWith(location.origin + '/_next/static/')) continue;
    frames.push({
      platform: 'web:javascript',
      filename: m[3]!.split('?')[0],
      function: m[1] || m[2] || '?',
      lineno: Number(m[4]),
      colno: Number(m[5]),
      in_app: true,
    });
  }
  // PostHog expects the throwing frame last; browser stacks list it first.
  frames.reverse();
  emit('$exception', {
    $exception_level: 'error',
    $exception_list: [
      {
        type: /^[A-Za-z]{0,40}Error$/.test(error.name) ? error.name : 'Error',
        value: 'Message withheld',
        mechanism: { handled: false, synthetic: false },
        stacktrace: { type: 'raw', frames },
      },
    ],
  });
}
export function apiEvent(method: string | undefined, url: string | undefined, status: number, ok: boolean) {
  if (!enabled || !url) return;
  const path = url.split('?')[0]!,
    verb = method?.toLowerCase();
  if (path === '/api/auth/logout') {
    resetAnalytics();
    return;
  }
  let event = events[verb + ' ' + path];
  if (verb === 'delete' && /^\/api\/campaigns\/[^/]+$/.test(path)) event = 'campaign_deleted';
  if (verb === 'post') {
    if (/^\/api\/campaigns\/[^/]+\/stop$/.test(path)) event = 'campaign_stopped';
    if (/^\/api\/campaigns\/[^/]+\/start$/.test(path)) event = 'campaign_started';
    if (/^\/api\/campaigns\/[^/]+\/leads$/.test(path)) event = 'campaign_leads_added';
    if (/^\/api\/content-research\/research-projects\/[^/]+\/profiles(?:\/paste)?$/.test(path))
      event = 'research_profile_added';
    const m = path.match(/^\/api\/(x-content|content)\/posts(\/[^/]+\/schedule)?$/);
    if (m) event = (m[1] === 'content' ? 'linkedin' : 'x') + (m[2] ? '_post_scheduled' : '_post_created');
  }
  if (!event) return;
  if (ok) emit(event);
  else if (status !== 401)
    emit('action_failed', {
      action: event,
      status_group: status >= 500 ? 'server' : status >= 400 ? 'client' : 'network',
    });
}

export function tourEvent(event: 'tour_started' | 'tour_step_viewed' | 'tour_skipped' | 'tour_completed' | 'tour_action_selected' | 'tour_replayed' | 'tour_task_completed' | 'tour_sample_opened' | 'tour_goal_selected', step: number, action?: 'research' | 'linkedin' | 'lists' | 'campaigns' | 'extension' | 'brand' | 'leads' | 'both') {
  emit(event, { step: step + 1, ...(action ? { action } : {}) });
}
