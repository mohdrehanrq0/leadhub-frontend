'use client';

import Image from 'next/image';

type LeadHubBrandLockupProps = {
  className?: string;
  /** Icon diameter in px. */
  size?: number;
};

export function LeadHubBrandLockup({ className = '', size = 36 }: LeadHubBrandLockupProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image src="/brand/growseeker-logo.svg" alt="" width={size} height={size} />
      <span
        className="font-semibold tracking-tight text-[#131b2e]"
        style={{ fontSize: Math.max(15, Math.round(size * 0.42)) }}
      >
        GrowSeeker
      </span>
    </div>
  );
}

export default LeadHubBrandLockup;
