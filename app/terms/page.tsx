import { publicMetadata } from '../../lib/seo';
import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_OPERATOR_BLURB, PRO_MONTHLY_INR, PRO_MONTHLY_USD } from '../../lib/legal';

export const metadata = publicMetadata(
  '/terms',
  'Terms of Service',
  'GrowSeeker terms of service: accounts, credits, Pro plan, liability, and use.',
);

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service">
      <LegalSection title="1. Agreement and operator">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <p>
          By creating an account or using GrowSeeker you agree to these Terms, the{' '}
          <Link href="/acceptable-use" className="font-medium text-slate-900 underline">
            Acceptable Use Policy
          </Link>
          , and the{' '}
          <Link href="/privacy" className="font-medium text-slate-900 underline">
            Privacy Policy
          </Link>
          . If you use GrowSeeker on behalf of an organization, you represent that you have authority
          to bind that organization.
        </p>
      </LegalSection>

      <LegalSection title="2. Eligibility and accounts">
        <p>
          You must be at least 18 and able to form a binding contract. Provide accurate registration
          information and keep credentials secure. You are responsible for activity under your
          account and API keys. Private beta access may be limited to allowlisted emails.
        </p>
      </LegalSection>

      <LegalSection title="3. Individual and workspace accounts">
        <p>
          GrowSeeker organizes product data in workspaces. Workspace owners and admins control member
          access. You must only invite people authorized to access the workspace&apos;s prospect and
          content data.
        </p>
      </LegalSection>

      <LegalSection title="4. Service description">
        <p>
          GrowSeeker helps you organize LinkedIn contacts, run invitation and message sequences,
          research creators, and prepare or schedule LinkedIn and X content. Configured actions,
          including comment-triggered messages, can run through your signed-in browser without a
          separate confirmation for each action. Review the recipients, conditions, text and
          schedule before enabling a workflow. Features may change, be feature-flagged, or be
          limited during beta.
        </p>
      </LegalSection>

      <LegalSection title="5. Free credits, paid credits, and GrowSeeker Pro">
        <p>
          New accounts may receive promotional free credits subject to anti-abuse limits and expiry
          shown in-product. Recipe and tool usage may consume credits according to the active price
          list.
        </p>
        <p>
          <strong>GrowSeeker Pro</strong> is a paid plan billed at{' '}
          <strong>
            {PRO_MONTHLY_USD} USD / {PRO_MONTHLY_INR} INR
          </strong>{' '}
          for a 30-day Pro period (prepaid extension via checkout). India checkout typically uses
          Razorpay (INR); international checkout may use Cryptomus. Optional credit packs may also
          be offered.
        </p>
        <p>
          Credits may be reserved when a job starts and captured, partially settled, or released
          when work completes or fails. See the{' '}
          <Link href="/refund-policy" className="font-medium text-slate-900 underline">
            Refund &amp; Cancellation Policy
          </Link>{' '}
          for billing disputes, wrong-person refunds, and cancellations.
        </p>
      </LegalSection>

      <LegalSection title="6. Third-party integrations">
        <p>
          GrowSeeker integrates with providers such as Apify, Gemini, OpenAI, TinyFish, Reoon, payment
          processors, and email delivery. Availability depends on those services. LinkedIn and X
          features require your own authenticated sessions via the browser extension where
          applicable.
        </p>
      </LegalSection>

      <LegalSection title="7. AI-generated research and content">
        <p>
          Research briefs, classifications, drafts, and related outputs may be incomplete, outdated,
          or incorrect. You must verify facts before outreach or publication. Outputs are provided
          “as is” without warranty of accuracy.
        </p>
      </LegalSection>

      <LegalSection title="8. LinkedIn and X platform disclaimers">
        <p>
          <a className="underline" href="https://www.linkedin.com/help/linkedin/answer/a1341543">
            LinkedIn prohibits third-party extensions that scrape or automate activity
          </a>
          . Using those features can lead to account restrictions. Daily limits do not grant
          platform permission. Only use features permitted by the relevant platform.
        </p>
        <p>
          GrowSeeker is not affiliated with LinkedIn or X. You remain responsible for complying with
          those platforms&apos; terms and for any account restrictions they impose. GrowSeeker does not
          guarantee uninterrupted publishing or that your account will never face limitations.
        </p>
      </LegalSection>

      <LegalSection title="9. Your content and ownership">
        <p>
          You retain ownership of content you upload or create in GrowSeeker. You grant GrowSeeker a
          limited license to host, process, and display that content solely to provide the service.
          You represent that you have the rights and lawful basis to submit prospect and content
          data.
        </p>
      </LegalSection>

      <LegalSection title="10. Acceptable use">
        <p>
          You must not use GrowSeeker for spam, harassment, unlawful collection or use of personal
          data, unauthorized access, or other prohibited conduct described in the{' '}
          <Link href="/acceptable-use" className="font-medium text-slate-900 underline">
            Acceptable Use Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="11. Suspension and termination">
        <p>
          We may suspend or terminate access for violations of these Terms, non-payment, abuse, or
          legal risk. You may stop using the service and request account closure via{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:privacy@growseeker.com">
            privacy@growseeker.com
          </a>{' '}
          or in-product privacy requests. Unused balances are handled under the Refund Policy and
          applicable law.
        </p>
      </LegalSection>

      <LegalSection title="12. Availability and modifications">
        <p>
          We aim for reliable service but do not guarantee uninterrupted availability. We may modify
          features, pricing, or these Terms. Material Terms changes will update the policy version;
          continued use after the effective date constitutes acceptance where permitted by law.
        </p>
      </LegalSection>

      <LegalSection title="13. Intellectual property">
        <p>
          GrowSeeker software, branding, and documentation remain the property of the individual
          operator (and licensors). These Terms do not transfer ownership of GrowSeeker IP to you.
        </p>
      </LegalSection>

      <LegalSection title="14. Limitation of liability">
        <p>
          To the maximum extent permitted by applicable law, GrowSeeker and its operator are not liable
          for indirect, incidental, special, consequential, or punitive damages, or for loss of
          profits, data, or business opportunities. Aggregate liability for claims relating to the
          service is limited to the amounts you paid to GrowSeeker for the service in the three months
          preceding the claim. Some jurisdictions do not allow certain limitations; those
          limitations apply only to the extent permitted.
        </p>
      </LegalSection>

      <LegalSection title="15. Indemnification">
        <p>
          To the extent enforceable under applicable law, you will indemnify and hold harmless
          GrowSeeker and its operator from claims arising out of your content, prospecting activities,
          violation of these Terms or third-party rights, or misuse of the service.
        </p>
      </LegalSection>

      <LegalSection title="16. Governing law and disputes">
        <p>
          These Terms are governed by the laws of India. Courts in India shall have jurisdiction,
          subject to mandatory consumer protections that may apply to you. Parties should first
          attempt good-faith resolution via{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:legal@growseeker.com">
            legal@growseeker.com
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="17. Contact">
        <p>
          Legal:{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:legal@growseeker.com">
            legal@growseeker.com
          </a>
          . See also{' '}
          <Link href="/contact" className="font-medium text-slate-900 underline">
            Contact &amp; Legal Information
          </Link>
          .
        </p>
      </LegalSection>
    </LegalShell>
  );
}
