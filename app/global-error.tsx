'use client';
import { useEffect } from 'react';
import { uncaughtError } from '@/lib/posthog';

// React render errors are caught by Next.js and never reach window "error", so report them here.
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    uncaughtError(error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '4rem 1rem' }}>
        <h2>Something went wrong</h2>
        <button type="button" onClick={reset}>
          Try again
        </button>
      </body>
    </html>
  );
}
