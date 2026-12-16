'use client';

import GetLogo from '@/components/common/getLogo';

type LeadHubBrandLockupProps = {
  className?: string;
  /** Icon diameter in px. */
  size?: number;
};

/** Rounded-square indigo hub mark + Lead(dark)Hub(blue) wordmark. */
export function LeadHubBrandLockup({ className = '', size = 36 }: LeadHubBrandLockupProps) {
  const iconInner = Math.round(size * 0.58);
  const radius = Math.max(8, Math.round(size * 0.25));

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className="flex shrink-0 items-center justify-center bg-[#2563EB]"
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden
      >
        <GetLogo className="block" width={String(iconInner)} height={String(iconInner)} color="#FFFFFF" />
      </div>
      <span
        className="font-semibold tracking-tight text-[#131b2e]"
        style={{ fontSize: Math.max(15, Math.round(size * 0.42)) }}
      >
        Lead<span className="text-[#2563EB]">Hub</span>
      </span>
    </div>
  );
}

export default LeadHubBrandLockup;
