import { publicMetadata } from '../../lib/seo';
import Link from 'next/link';
import { LegalSection, LegalShell } from '../../components/legal/LegalShell';
import { LEGAL_OPERATOR_BLURB, PRO_MONTHLY_INR, PRO_MONTHLY_USD } from '../../lib/legal';

export const metadata = publicMetadata(
  '/refund-policy',
  'Refund & Cancellation Policy',
  'GrowSeeker refunds for Pro, credits, failed operations, and billing disputes.',
);

export default function RefundPolicyPage() {
  return (
    <LegalShell title="Refund & Cancellation Policy">
      <LegalSection title="1. Operator">
        <p>{LEGAL_OPERATOR_BLURB}</p>
        <p>
          Billing questions:{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:legal@growseeker.com">
            legal@growseeker.com
          </a>
          . This policy supplements the{' '}
          <Link href="/terms" className="font-medium text-slate-900 underline">
            Terms of Service
          </Link>
          . It does not override non-waivable statutory consumer rights that apply to you.
        </p>
      </LegalSection>

      <LegalSection title="2. Products covered">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>GrowSeeker Pro</strong> — {PRO_MONTHLY_USD} USD / {PRO_MONTHLY_INR} INR for a
            monthly subscription through Razorpay or Cryptomus.
          </li>
          <li>
            <strong>Credit packs</strong> — optional prepaid credits for metered research/tools when
            offered in-product.
          </li>
          <li>
            <strong>Promotional free credits</strong> — signup or promo grants, which may expire and
            are generally non-cash-refundable.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Duplicate payment">
        <p>
          If you are charged twice for the same order due to a payment-provider or system error,
          contact us with the order/payment references. Eligible duplicate charges will be corrected
          by refund to the original payment method or by equivalent credit adjustment.
        </p>
      </LegalSection>

      <LegalSection title="4. Failed operations that consumed credits">
        <p>
          When a research or tool operation fails before billable completion, GrowSeeker generally
          releases reserved credits or does not capture the reservation. If credits were charged in
          error for a clearly failed operation, we will release or refund those credits to your
          workspace wallet after review.
        </p>
      </LegalSection>

      <LegalSection title="5. Wrong-person results">
        <p>
          For find-contacts and related flows, GrowSeeker provides an in-product{' '}
          <strong>wrong person</strong> feedback path that can automatically refund matched credits
          subject to rate limits and review (for example high refund rates may require manual
          review). Use the product feedback controls first; escalate to{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:legal@growseeker.com">
            legal@growseeker.com
          </a>{' '}
          if needed.
        </p>
      </LegalSection>

      <LegalSection title="6. Successfully completed research">
        <p>
          Completed research or tool results that were delivered according to product rules are not
          eligible for an automatic cash refund merely because you dislike the quality, tone, or
          usefulness of the output. AI and enrichment outputs can be imperfect; verify before use.
        </p>
      </LegalSection>

      <LegalSection title="7. How to stop renewing Pro">
        <p>
          Cancel renewal in Billing before the next charge. Access continues through the paid period. Mid-period
          cancellations do not automatically entitle you to a partial cash refund for unused days,
          except where required by applicable law or where we agree in writing (for example proven
          non-delivery of the paid entitlement).
        </p>
      </LegalSection>

      <LegalSection title="8. Unused purchased credits">
        <p>
          Purchased credits remain in your workspace wallet until consumed, subject to any expiry or
          plan terms disclosed at purchase or in-product. Cash refunds for unused purchased credits
          are not automatic; requests are assessed case-by-case under applicable law and the
          purchase terms shown at checkout.
        </p>
      </LegalSection>

      <LegalSection title="9. Account suspension">
        <p>
          If an account is suspended for Acceptable Use or Terms violations, unused balances may be
          withheld pending review. Where suspension is not due to your breach, we will handle unused
          balances consistently with this policy and applicable law.
        </p>
      </LegalSection>

      <LegalSection title="10. How to request a billing correction">
        <p>
          Email{' '}
          <a className="font-medium text-slate-900 underline" href="mailto:legal@growseeker.com">
            legal@growseeker.com
          </a>{' '}
          with your account email, workspace name, payment reference (Razorpay/Cryptomus), and a
          short description. If Pro did not activate, include the payment date and the access status
          shown in Billing. Never send card numbers, passwords, one-time codes or wallet recovery
          phrases. We aim to respond within a reasonable period. Payment providers may also offer
          their own dispute mechanisms.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
