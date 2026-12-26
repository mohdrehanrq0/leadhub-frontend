import { publicMetadata } from '../../lib/seo';
import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_NAV, LEGAL_OPERATOR_BLURB } from '../../lib/legal';

export const metadata = publicMetadata(
  '/contact',
  'Contact & Legal Information',
  'Legal and privacy contact information for GrowSeeker.',
);

export default function ContactPage() {
  return (
    <LegalShell title="Contact & Legal Information">
      <LegalSection title="How can we help?">
        <p>
          Choose a topic to open a pre-addressed email. For account issues, include the workspace
          name. For billing, add the payment reference. Remove private contact details from
          screenshots and never send passwords or sign-in codes.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['Product and beta access', 'beta'],
            ['Privacy or deletion', 'privacy'],
            ['Payment or refund', 'legal'],
            ['Report abuse', 'legal'],
            ['Data processing agreement', 'legal'],
            ['Terms and policies', 'legal'],
          ].map(([topic, inbox]) => (
            <a
              className="rounded-xl border border-blue-100 bg-blue-50 p-4 font-semibold text-blue-900 hover:bg-blue-100"
              key={topic}
              href={'mailto:' + inbox + '@growseeker.com?subject=' + encodeURIComponent(topic)}
            >
              {topic} ↗<span className="block text-sm font-normal">{inbox}@growseeker.com</span>
            </a>
          ))}
        </div>
      </LegalSection>
      <LegalSection title="Operator">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Product:</strong> GrowSeeker
          </li>
          <li>
            <strong>Website:</strong>{' '}
            <a className="font-medium text-slate-900 underline" href="https://growseeker.com">
              https://growseeker.com
            </a>
          </li>
          <li>
            <strong>Operated by:</strong> Mohd Rehan Qureshi
          </li>
          <li>
            <strong>Legal status:</strong> Individually owned and operated; not currently
            incorporated as a company or LLP
          </li>
          <li>
            <strong>Country:</strong> India
          </li>
          <li>
            <strong>Public address:</strong> Not published (privacy). Contact us by email.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Legal documents">
        <ul className="list-disc space-y-2 pl-5">
          {LEGAL_NAV.filter((item) => item.href !== '/contact').map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="font-medium text-slate-900 underline">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </LegalSection>
    </LegalShell>
  );
}
