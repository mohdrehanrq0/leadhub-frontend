import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_NAV, LEGAL_OPERATOR_BLURB } from '../../lib/legal';

export const metadata = {
  title: 'Contact & Legal Information — LeadHub',
  description: 'Legal and privacy contact information for LeadHub.',
};

export default function ContactPage() {
  return (
    <LegalShell title="Contact & Legal Information">
      <LegalSection title="Operator">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Product:</strong> LeadHub
          </li>
          <li>
            <strong>Website:</strong>{' '}
            <a className="font-medium text-slate-900 underline" href="https://leadhub.io">
              https://leadhub.io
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

      <LegalSection title="Email contacts">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Legal:{' '}
            <a className="font-medium text-slate-900 underline" href="mailto:legal@leadhub.io">
              legal@leadhub.io
            </a>
          </li>
          <li>
            Privacy / data requests:{' '}
            <a className="font-medium text-slate-900 underline" href="mailto:privacy@leadhub.io">
              privacy@leadhub.io
            </a>
          </li>
          <li>
            Beta / product access:{' '}
            <a className="font-medium text-slate-900 underline" href="mailto:beta@leadhub.io">
              beta@leadhub.io
            </a>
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
