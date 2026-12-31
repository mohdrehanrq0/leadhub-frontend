import { enabled, uncaughtError } from '@/lib/posthog';

if (!enabled && process.env.NODE_ENV === 'development') {
  console.error(
    'NEXT_PUBLIC_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_KEY is configured',
  );
}

// Global error reporting. uncaughtError sends nothing without analytics consent.
window.addEventListener('error', (event) => uncaughtError(event.error));
window.addEventListener('unhandledrejection', (event) => uncaughtError(event.reason));
