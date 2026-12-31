import {AnalyticsChoice} from '@/components/common/Analytics';
import { publicMetadata } from '../../lib/seo';
import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_OPERATOR_BLURB } from '../../lib/legal';

export const metadata = publicMetadata(
  '/cookies',
  'Cookie Policy',
  'Cookies, session storage, extension storage, and tracking technologies on GrowSeeker.',
);

export default function CookiesPage() {
  return (
    <LegalShell title="Cookie Policy">
      <LegalSection title="1. Operator">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <p>
          This Cookie Policy explains how GrowSeeker uses cookies and similar technologies. It should
          be read with the{' '}
          <Link href="/privacy" className="font-medium text-slate-900 underline">
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="2. What we use">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Authentication and session cookies / tokens:</strong> to keep you signed in and
            protect account sessions on the GrowSeeker web app and API.
          </li>
          <li>
            <strong>Security and preference storage:</strong> local browser storage for UI
            preferences and session continuity where needed. For example,{' '}
            <code>leadhub_workspace_id</code> remembers the selected workspace and{' '}
            <code>leadhub_extension_id</code> helps the dashboard find the extension. These local
            storage entries can persist between visits until removed or replaced. Clearing browser
            storage does not delete workspace records on our servers.
          </li>
          <li>
            <strong>Chrome extension storage:</strong> the extension uses{' '}
            <code className="text-xs">chrome.storage</code> (and related browser APIs) to store
            connection state and operational data. LinkedIn/X session cookies stay in the browser
            for those sites and are not uploaded to GrowSeeker as credentials.
          </li>
          <li>
            <strong>Guest Tools anti-abuse fingerprinting:</strong> public Tools may use browser
            fingerprint signals to limit abuse of free usage. This is not a marketing analytics
            suite.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Analytics and advertising">
        <p>
          When optional analytics is enabled, we ask before sending website usage events to PostHog.
          This browser stores your choice locally. After you agree, we store a random browser ID,
          a first campaign source category and a session identifier. Sessions rotate after 30 minutes
          of inactivity. You can stop future analytics and clear the identifiers here. Your choice
          does not affect product access. We do not enable advertising pixels or session recording through this integration.
        </p><AnalyticsChoice/>
      </LegalSection>

      <LegalSection title="4. Third-party cookies">
        <p>
          Payment checkouts (Razorpay / Cryptomus) and linked third-party sites may set their own
          cookies under their policies. LinkedIn and X set cookies when you use those platforms;
          GrowSeeker does not control them.
        </p>
      </LegalSection>

      <LegalSection title="5. Managing preferences">
        <p>
          You can clear cookies and site data in your browser settings, and remove or disable the
          GrowSeeker extension. Blocking essential auth cookies will prevent login. For privacy
          requests, contact{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:privacy@growseeker.com">
            privacy@growseeker.com
          </a>
          .
        </p>
      </LegalSection>
    </LegalShell>
  );
}
