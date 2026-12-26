/**
 * Feature flags for frontend surfaces (Week 1 recipe-library freeze).
 * Keep in sync with leadhub-backend/src/config/feature-flags.ts.
 * Set a parked/killed flag to true to restore that surface.
 */
export const APOLLO_UI_ENABLED = false;

/** Enables Recipes · Runs · API · Billing primary nav. */
export const RECIPE_LIBRARY_NAV = true;

/**
 * Account registration UI + /signup route.
 * Keep false to hide signup; set true to restore self-serve join.
 */
export const AUTH_SIGNUP_UI = false;

/** Parked / killed product surfaces — default off for Week 1. */
export const LEADS_CRM_UI = false;
export const SIGNUPS_UI = false;
export const CAPTURES_UI = false;
export const OUTREACH_UI = false;
export const MONITORING_UI = false;
export const TEAM_UI = false;
export const LISTS_UI = true;
export const CAMPAIGNS_UI = true;
/** LinkedIn organic content drafts / calendar / extension publish. */
export const CONTENT_UI = true;
/** Content Research Studio — research projects, watchlists, intelligence. */
export const CONTENT_RESEARCH_UI = true;
export const AGENT_BUILDER_UI = false;
export const EXTENSION_SETTINGS_UI = false;

/** BYOK (Bring Your Own Keys) settings UI — disabled when using platform keys. */
export const BYOK_UI_ENABLED = false;

/**
 * Recipe-as-data engine — Research home (/research) + editor (/research/engine/[id]).
 * Keep in sync with backend RECIPE_ENGINE_V2. Defaults on unless explicitly set false.
 */
export const RECIPE_ENGINE_V2 = process.env.NEXT_PUBLIC_RECIPE_ENGINE_V2 !== 'false';

/**
 * Settings → Browser Extension (token create / connect).
 * Always on for internal GrowSeeker use — connecting the extension is required to
 * test LinkedIn queue handoff. Full legacy capture/outreach cards on that page
 * still require EXTENSION_SETTINGS_UI.
 */
export const EXTENSION_CONNECTION_ENABLED = true;
