# GrowSeeker product analytics

## Deployment

1. In the PostHog project, copy the project token beginning with phc_. Never use a personal key. Choose the project's US or EU cloud region.
2. In the frontend Vercel project set NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_REGION (us or eu) for Production. Redeploy the frontend. Leave previews unconfigured or use a separate test project. Remove the token and rebuild to disable.
3. On a clean browser visit /?utm_source=linkedin. Before choosing, check that no PostHog request fires. Allow analytics and check PostHog Live events. Use /cookies to withdraw. Check signup with a test account, onboarding, extension connection, a draft and the billing page. No payment is necessary for this test.
4. Run node --test tests/posthog.test.cjs for mocked regression tests. Direct Capture API reference at https://posthog.com/docs/api/capture.

## Dashboard recipe

Create a dashboard named GrowSeeker • Acquisition and activation. Use unique users for funnels and trends unless specified. A user here means a consenting browser identity until logout, storage reset or withdrawal. Separate devices and logins can count again. Data blockers and people who decline are absent. No session replay, autocapture, third-party tracking in the Chrome extension or raw user and workspace IDs. No link to billing account identities.

| Insight | Setup | Decision |
|---|---|---|
| Visitor to verified | Ordered 7-day funnel starting with $pageview filtered to page = landing, then signup_submitted, email_verified. Break down by first_source. | Identify the most effective tagged distribution channel. |
| Pricing interest | $pageview (landing) → pricing_viewed → signup_cta_clicked, 1 day. | Check if people reach pricing and click signup. CTA can be anywhere on the homepage. |
| Setup | email_verified → onboarding_completed → extension_connected, 7 days | Watch the largest drop. Connections only count when confirmed from the extension settings screen. |
| Agency path | extension_connected → prospect_list_created → campaign_created → campaign_started, 14 days | Observe one specific path. Users can create lists before connecting. |
| Creator path | onboarding_completed → linkedin_post_created → linkedin_post_scheduled, 14 days | Compare with x_post_created and x_post_scheduled. A schedule does not guarantee publication. |
| Commercial intent | $pageview (page = billing) → upgrade_clicked → checkout_started, 24 hours | Filter upgrade_clicked by provider. A resumed checkout can repeat. |
| Return after checkout | checkout_started → active_subscription_seen, 7 days | A returning visitor saw active Pro in Billing. This is a proxy. Verify charges and renewals in provider records. Exclude free_pro_activated from revenue. |
| Weekly repeat activity | Retention from onboarding_completed to campaign_started or a scheduled post each subsequent week | Compare repeat product use between channels. |
| Errors | Trend action_failed by action and status_group. Separately track extension_connect_failed. | Count of selected web requests that failed, excluding 401 refreshes. Review backend logs to diagnose. |

Other events include login_succeeded, brief_saved, connections_imported, campaign_leads_added, engagement_settings_saved, research_profile_added, coupon_previewed and cancellation_requested. Also leads_imported, leads_enrichment_started (one per batch, so count unique users), leads_exported, outreach_agent_created, post_automation_created, content_pack_downloaded, mcp_connection_approved, credit_checkout_started, credit_purchase_verified (Razorpay only), campaign_stopped and campaign_deleted. Events reflect successful web requests except explicit click, page, error and observation events.

## Error tracking

Uncaught errors and unhandled rejections (instrumentation-client.ts) and root render errors (app/global-error.tsx) are sent as $exception to PostHog Error tracking, only after analytics consent and at most 10 per page load. They carry the error class and code locations in our own JavaScript bundles. Error messages, page URLs and handled errors are not sent.

## Founder routine

Use ?utm_source=linkedin, x, twitter, substack, chrome or partner on the first visit. Other values become other. Missing values become direct. Attribution starts at the first consented event. Each Friday record verified, connected, activated, checkout and observed active counts with the previous week's totals. Inspect one drop at a time, interview three users and choose one change. Reconcile actual cash and second-month renewals separately.
