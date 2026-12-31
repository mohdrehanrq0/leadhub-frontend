import { publicMetadata } from '../../lib/seo';
import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_OPERATOR_BLURB } from '../../lib/legal';

export const metadata = publicMetadata(
  '/privacy',
  'Privacy Policy',
  'How GrowSeeker collects, uses, stores, and deletes personal data.',
);

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <LegalSection title="Data privacy notice">
        <p>
          GrowSeeker uses account details to provide access and handle billing. When a workspace adds
          people to a campaign, GrowSeeker processes profile and contact details, message templates,
          invitation status and reply activity to run the steps that workspace selects.
        </p>
        <p>
          Research watchlists can include creator profiles, posts and engagement counts. If you
          share a Content Pack with an AI service or authorize an MCP integration, review the data
          you share and that service’s privacy terms first.
        </p>
        <p>
          If someone added your profile and you do not have an account, you can still{' '}
          <a
            className="underline"
            href="mailto:privacy@growseeker.com?subject=Profile%20privacy%20request"
          >
            request access, correction or deletion
          </a>
          . Include the relevant profile URL and, if known, the business that contacted you. Please
          leave out passwords and private messages.
        </p>
      </LegalSection>
      <LegalSection title="1. Who operates GrowSeeker">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <p>
          Privacy contact:{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:privacy@growseeker.com">
            privacy@growseeker.com
          </a>
          . Country of operation: India. We do not publish a residential street address.
        </p>
      </LegalSection>

      <LegalSection title="2. Scope">
        <p>
          This policy describes how GrowSeeker processes personal data when you use the website
          (including growseeker.com and related app hosts), dashboard, public API, Chrome extension, MCP
          integrations, and related services. It applies to account holders, workspace members, and,
          where relevant, individuals whose professional information appears in research you run.
          LinkedIn and X are independent platforms with their own privacy practices.
        </p>
        <p>
          We prepare GrowSeeker for India&apos;s Digital Personal Data Protection Act, 2023 and the
          Digital Personal Data Protection Rules, 2025 (phased commencement). This document does not
          claim that every future statutory obligation is already in force as of the date above.
        </p>
      </LegalSection>

      <LegalSection title="3. Information we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Account information:</strong> email, name, password hash, verification status,
            and Terms/Privacy acceptance timestamps and versions.
          </li>
          <li>
            <strong>Workspace and member information:</strong> workspace name/settings, member
            roles, onboarding/company profile fields, and preferences.
          </li>
          <li>
            <strong>Prospect and company information:</strong> names, roles, LinkedIn/X URLs,
            emails, company identifiers, and related professional fields you provide or that
            research recipes produce.
          </li>
          <li>
            <strong>LinkedIn and X profile information:</strong> public or session-authorized
            profile, post, and engagement data you sync or publish via the extension or product
            features.
          </li>
          <li>
            <strong>Research jobs, results, and evidence:</strong> job status, briefs, facts,
            sources, confidence, timestamps, and related artifacts.
          </li>
          <li>
            <strong>Content drafts, posts, and uploads:</strong> LinkedIn/X drafts, articles, media
            metadata, research knowledge, and campaign-related content.
          </li>
          <li>
            <strong>API keys, logs, and technical information:</strong> API key metadata (BYOK
            secrets encrypted at rest), request metadata, job diagnostics, IP-related anti-abuse
            signals, and security logs.
          </li>
          <li>
            <strong>Billing and transaction records:</strong> plan status, credit balances, payment
            history, and provider order references (Razorpay / Cryptomus).
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. How we use information">
        <p>We use information to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Provide research, enrichment, content, campaign, billing, and API features.</li>
          <li>Authenticate users, isolate workspaces, and prevent abuse.</li>
          <li>Meter credits, fulfill Pro plan purchases, and process payments.</li>
          <li>Improve reliability, debug failures, and secure the service.</li>
          <li>Respond to privacy, support, and legal requests.</li>
          <li>Comply with applicable law and enforce our Terms and Acceptable Use Policy.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. AI processing and third-party providers">
        <p>
          Research classification, extraction, synthesis, and related features may use large
          language models and enrichment providers. Platform-managed keys are used by default;
          customer BYOK (when enabled) stores your keys encrypted for use on your behalf only.
        </p>
        <p>Current subprocessors and infrastructure involved in processing include:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Apify</strong> — LinkedIn profile, company, and employee data collection.
          </li>
          <li>
            <strong>Google Gemini</strong> — research classification, extraction, and synthesis.
          </li>
          <li>
            <strong>OpenAI</strong> — AI failover and related AI functionality.
          </li>
          <li>
            <strong>TinyFish</strong> — web search, fetching, and research.
          </li>
          <li>
            <strong>Reoon</strong> — email verification.
          </li>
          <li>
            <strong>PostgreSQL / Redis</strong> — application data, queues, locks, and background
            processing.
          </li>
          <li>
            <strong>AWS (ap-south-1)</strong> — object storage (S3) and related hosting for
            application data/media where configured.
          </li>
          <li>
            <strong>Zoho SMTP</strong> — transactional email (verification, resets, notices).
          </li>
          <li>
            <strong>Razorpay</strong> — INR payments.
          </li>
          <li>
            <strong>Cryptomus</strong> — international / crypto payments.
          </li>
        </ul>
        <p>
          With your permission, the website sends selected events to PostHog to measure acquisition,
          setup, feature use and checkout attempts. Events include random browser and session IDs,
          page categories, campaign source category, timestamps, payment provider choice, subscription status and broad
          error categories. PostHog receives standard network information such as the IP address.
          We request that geographic enrichment be disabled. This integration does not record sessions
          or send prospect details, message text, email addresses, credentials or payment details.
          Separately, server billing analytics send PostHog subscription events, observation times,
          provider, currency, plan amounts and daily recurring revenue totals without account identifiers,
          payment credentials or browser IDs. The Chrome extension does not run this tracker. Change your choice in <Link href="/cookies">Cookie settings</Link>.
        </p>
      </LegalSection>

      <LegalSection title="6. Browser extension, permissions, and session handling">
        <p>
          The GrowSeeker Chrome extension requests permissions such as storage, cookies, tabs,
          scripting, and host access to LinkedIn/X and GrowSeeker APIs so it can sync research
          profiles/posts and publish content you authorize.
        </p>
        <p>
          <strong>LinkedIn and X session cookies remain in your browser.</strong> GrowSeeker does not
          upload LinkedIn <code className="text-xs">li_at</code> / X session tokens to GrowSeeker
          servers. The extension uses your authenticated browser session locally to call those
          platforms; GrowSeeker stores the resulting content and metadata you choose to sync or
          publish.
        </p>
      </LegalSection>

      <LegalSection title="7. LinkedIn and X">
        <p>
          Users initiate and authorize LinkedIn/X activities. GrowSeeker is an independent product and
          is not affiliated with LinkedIn or X. Those platforms control their own services, rules,
          and privacy practices. You remain responsible for your accounts and for complying with
          third-party platform terms. GrowSeeker does not guarantee that an account will never face
          platform restrictions.
        </p>
      </LegalSection>

      <LegalSection title="8. Data sharing">
        <p>
          We share data with subprocessors listed above as needed to run the service, with payment
          providers to process transactions, and when required by law or to protect rights and
          safety. We do not sell personal data. Workspace members you invite can access workspace
          data according to their roles.
        </p>
      </LegalSection>

      <LegalSection title="9. International transfers">
        <p>
          GrowSeeker operates from India. Some providers may process data in other countries. Where
          transfers occur, we rely on appropriate contractual and provider safeguards available for
          those services. Customers (especially agencies) remain responsible for their own lawful
          basis when submitting prospect data for processing.
        </p>
      </LegalSection>

      <LegalSection title="10. Retention and deletion">
        <p>
          You can delete research runs from History / Runs (and via{' '}
          <code className="text-xs">DELETE /api/v1/runs/:id</code>). Workspace data is retained
          until you delete it or we close the account following a verified deletion request. We do
          <strong> not</strong> currently promise an automated calendar purge (for example a fixed
          90-day sweep). Operational backups and security logs may be retained for a limited period
          after application-level deletion for continuity and security.
        </p>
      </LegalSection>

      <LegalSection title="11. Security">
        <p>
          We use workspace isolation, encrypted storage of sensitive keys, authenticated sessions
          (JWT), rate limits, CORS controls, and environment-managed secrets. No method of
          transmission or storage is fully secure; please use strong passwords and protect API keys.
        </p>
      </LegalSection>

      <LegalSection title="12. Your privacy rights and requests">
        <p>
          Depending on applicable law, you may request access, correction, export, or deletion of
          personal data we hold about you. In-product: Settings → Account includes privacy request
          actions. You may also email{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:privacy@growseeker.com">
            privacy@growseeker.com
          </a>
          . Account-closure and full export requests are fulfilled manually after verification.
          Self-serve run deletion remains available in the product.
        </p>
      </LegalSection>

      <LegalSection title="13. Children">
        <p>
          GrowSeeker is a B2B professional tool and is not directed to children. We do not knowingly
          collect personal data from individuals under 18.
        </p>
      </LegalSection>

      <LegalSection title="14. Cookies and analytics">
        <p>
          See our{' '}
          <Link href="/cookies" className="font-medium text-slate-900 underline">
            Cookie Policy
          </Link>{' '}
          for authentication cookies, extension storage, and anti-abuse fingerprinting used by guest
          Tools.
        </p>
      </LegalSection>

      <LegalSection title="15. Policy changes">
        <p>
          We may update this policy. Material changes will be reflected by updating the date and
          policy version on this page. Where appropriate, we may notify account holders (for example
          by email or in-product notice). Continued use after the effective date constitutes
          acceptance of the updated policy where permitted by law.
        </p>
      </LegalSection>

      <LegalSection title="16. Contact">
        <p>
          Privacy:{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:privacy@growseeker.com">
            privacy@growseeker.com
          </a>
          . Legal:{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:legal@growseeker.com">
            legal@growseeker.com
          </a>
          . Also see{' '}
          <Link href="/contact" className="font-medium text-slate-900 underline">
            Contact &amp; Legal Information
          </Link>
          .
        </p>
      </LegalSection>
    </LegalShell>
  );
}
