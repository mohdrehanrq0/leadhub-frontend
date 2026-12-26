import { publicMetadata } from '../../lib/seo';
import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_OPERATOR_BLURB } from '../../lib/legal';

export const metadata = publicMetadata(
  '/dpa',
  'Data Processing Addendum',
  'GrowSeeker DPA for B2B customers: controller/processor roles and subprocessors.',
);

export default function DpaPage() {
  return (
    <LegalShell title="Data Processing Addendum">
      <LegalSection title="1. Parties and operator">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <p>
          This Data Processing Addendum (&quot;DPA&quot;) applies when a business customer
          (&quot;Customer&quot;) uses GrowSeeker to process personal data relating to prospects,
          clients, or end users in connection with the service. It supplements the{' '}
          <Link href="/terms" className="font-medium text-slate-900 underline">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="font-medium text-slate-900 underline">
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="2. Roles">
        <p>
          For Customer-submitted prospect and client data, Customer is typically the{' '}
          <strong>controller</strong> (or equivalent under applicable law) determining the purposes
          of processing. GrowSeeker acts as a <strong>processor</strong> (or service provider) that
          processes that data on Customer&apos;s documented instructions as implemented through the
          product (for example syncing a contact list, scheduling a post or checking campaign
          replies).
        </p>
        <p>
          Depending on the features Customer enables, the people involved may include prospects,
          existing connections, creators, commenters and workspace members. Records may include
          names, profile links, professional contact details, posts, campaign messages, engagement
          and delivery status. Processing includes collecting, organizing, storing and transmitting
          those records for the selected workflows. Section 7 addresses deletion and return.
        </p>
        <p>
          For GrowSeeker&apos;s own account, billing, security, and product-improvement data about
          Customer users, GrowSeeker acts as an independent controller.
        </p>
      </LegalSection>

      <LegalSection title="3. Customer responsibilities">
        <p>Customer is responsible for:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Determining whether it has the necessary rights and lawful basis to provide prospect and
            personal information to GrowSeeker.
          </li>
          <li>
            Providing required notices to individuals and honoring applicable data-subject requests
            that must be handled by Customer as controller.
          </li>
          <li>Configuring workspace access so only authorized personnel can view Customer data.</li>
          <li>
            Complying with LinkedIn, X, email, and other third-party platform rules when using
            synced or published data.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. GrowSeeker processor obligations">
        <p>Where GrowSeeker processes Customer personal data as a processor, GrowSeeker will:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Process such data only to provide the service and related support/security.</li>
          <li>
            Require personnel and subprocessors who access the data to protect it confidentially.
          </li>
          <li>
            Implement appropriate technical and organizational security measures (workspace
            isolation, access controls, encrypted sensitive keys, logging).
          </li>
          <li>
            Assist Customer with reasonable deletion/export requests for workspace data that GrowSeeker
            can access, subject to verification and product capabilities.
          </li>
          <li>
            Notify Customer without undue delay after becoming aware of a personal-data breach
            affecting Customer data, where required.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Subprocessors">
        <p>
          Customer authorizes GrowSeeker to engage subprocessors necessary to operate the service,
          including currently: Apify, Google Gemini, OpenAI, TinyFish, Reoon, Zoho SMTP, AWS
          infrastructure (including S3 in ap-south-1 where used), PostgreSQL hosting, Redis,
          Razorpay, and Cryptomus. GrowSeeker remains responsible for subprocessors&apos; performance
          as relates to this DPA.
        </p>
      </LegalSection>

      <LegalSection title="6. International processing">
        <p>
          Processing may involve providers outside India. Customer is responsible for assessing
          transfer requirements applicable to its own compliance program. GrowSeeker will provide
          reasonable information about processing locations upon request to{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:privacy@growseeker.com">
            privacy@growseeker.com
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="7. Deletion and return">
        <p>
          Customer may delete research runs and many workspace objects in-product. Upon verified
          account or workspace closure requests, GrowSeeker will delete or de-identify Customer
          personal data from active systems within a reasonable period, except where retention is
          required for legal, billing, security, or backup integrity purposes (backups/logs may
          persist for a limited time).
        </p>
      </LegalSection>

      <LegalSection title="8. Order of precedence">
        <p>
          If there is a conflict between this DPA and the Terms regarding processing of Customer
          personal data, this DPA controls for that subject. This DPA is a product standard addendum
          and is not a substitute for Customer&apos;s own legal review.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
