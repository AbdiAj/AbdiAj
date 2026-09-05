'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center bg-ink-50/60">
      <div className="container-page py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-md text-ink-600">
          An unexpected error occurred. Please try again — if it keeps happening, contact support.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-secondary">
            Back to home
          </Link>
        </div>
        {error.digest && <p className="mt-6 font-mono text-xs text-ink-400">{error.digest}</p>}
      </div>
    </div>
  );
}
