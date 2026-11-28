'use client';

import { useId, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Hover and keyboard-focus tooltip for usage limits. Shows why an action is blocked and when it resumes.
 * The trigger is focusable, and the bubble is linked with aria-describedby for screen readers.
 */
export function UsageTooltip({
  content,
  children,
  className,
  bubbleClassName,
}: {
  content: ReactNode;
  children: ReactNode;
  className?: string;
  bubbleClassName?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span
      className={cn('relative inline-flex max-w-full', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <span
        tabIndex={0}
        aria-describedby={id}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="inline-flex max-w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-settings-accent/40"
      >
        {children}
      </span>
      <span
        id={id}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-72 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-left text-xs leading-5 text-white shadow-lg transition-opacity duration-150',
          open ? 'visible opacity-100' : 'invisible opacity-0',
          bubbleClassName,
        )}
      >
        {content}
      </span>
    </span>
  );
}
