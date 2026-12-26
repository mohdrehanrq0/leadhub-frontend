import { publicMetadata } from '../../lib/seo';
import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_OPERATOR_BLURB } from '../../lib/legal';

export const metadata = publicMetadata(
  '/acceptable-use',
  'Acceptable Use Policy',
  'Prohibited uses of GrowSeeker: spam, unlawful prospecting, abuse, and misuse.',
);

export default function AcceptableUsePage() {
  return (
    <LegalShell title="Acceptable Use Policy">
      <LegalSection title="1. Purpose">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <p>
          This Acceptable Use Policy (AUP) forms part of the{' '}
          <Link href="/terms" className="font-medium text-slate-900 underline">
            Terms of Service
          </Link>
          . It restricts misuse of GrowSeeker&apos;s prospect research, enrichment, content, campaign,
          API, and extension features.
        </p>
      </LegalSection>

      <LegalSection title="2. Prohibited activities">
        <p>You must not use GrowSeeker to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Send spam, harass individuals, or run deceptive outreach campaigns.</li>
          <li>
            Unlawfully collect, buy, sell, or use personal information, or process prospect data
            without a lawful basis and necessary rights.
          </li>
          <li>Attempt unauthorized access to accounts, systems, or data that is not yours.</li>
          <li>
            Circumvent security controls of GrowSeeker, LinkedIn, X, or other third-party platforms.
          </li>
          <li>Upload stolen credentials or unlawfully obtained datasets.</li>
          <li>Impersonate others or publish deceptive content through GrowSeeker integrations.</li>
          <li>
            Abuse APIs, automate beyond documented limits, or attempt to bypass credit, rate, or
            plan limits.
          </li>
          <li>
            Interfere with service integrity (malware, scraping our product UI abusively, denial of
            service, reverse engineering except where mandatory law allows).
          </li>
          <li>Use the product to violate applicable laws or third-party rights.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Outreach and publishing">
        <p>
          Respect requests to stop contact. Remove the person from further outreach and check any
          active sequences. A request for a guide in a comment does not give permission for
          unrelated promotions.
        </p>
        <p>
          Use only accounts you are authorized to manage. Do not bypass platform limits, simulate
          engagement or republish another creator’s work without permission. Review{' '}
          <a className="underline" href="https://www.linkedin.com/help/linkedin/answer/a1341543">
            LinkedIn’s automation restrictions
          </a>{' '}
          before connecting an account.
        </p>
      </LegalSection>
      <LegalSection title="3. Professional prospect research">
        <p>
          GrowSeeker is designed for legitimate B2B research and list preparation. You remain
          responsible for how you use research outputs, including compliance with privacy,
          telemarketing, anti-spam, and platform rules. Agencies and businesses that process
          prospect data should review the{' '}
          <Link href="/dpa" className="font-medium text-slate-900 underline">
            Data Processing Addendum
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="4. Enforcement">
        <p>
          We may investigate suspected violations, remove content, suspend or terminate accounts,
          withhold unused balances pending review, and report unlawful activity to authorities where
          appropriate.
        </p>
      </LegalSection>

      <LegalSection title="5. Reporting">
        <p>
          Report abuse to{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:legal@growseeker.com">
            legal@growseeker.com
          </a>
          .
        </p>
      </LegalSection>
    </LegalShell>
  );
}
