'use client';

import { useState } from 'react';

export default function NewsletterForm({
  placeholder,
  cta,
  success,
}: {
  placeholder: string;
  cta: string;
  success: string;
}) {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="mt-4 rounded-xl bg-brand-500/15 px-4 py-3 text-sm text-brand-200" role="status">
        {success}
      </p>
    );
  }

  return (
    <form
      className="mt-4 flex min-w-0 flex-wrap gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        }).catch(() => null);
        setDone(true);
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">
        {placeholder}
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-xl border border-ink-700 bg-ink-800 px-3.5 py-2.5 text-sm text-white placeholder:text-ink-500 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
      <button type="submit" className="btn shrink-0 bg-brand-500 px-4 py-2.5 text-sm text-white hover:bg-brand-400">
        {cta}
      </button>
    </form>
  );
}
