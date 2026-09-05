'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SearchIcon } from './Icons';

export default function HeroSearch({
  placeholder,
  cta,
  popularLabel,
  suggestions,
}: {
  placeholder: string;
  cta: string;
  popularLabel: string;
  suggestions: string[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  function go(value: string) {
    const term = value.trim();
    router.push(term ? `/courses?q=${encodeURIComponent(term)}` : '/courses');
  }

  return (
    <div className="w-full max-w-2xl">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          go(query);
        }}
        className="flex flex-col gap-2 rounded-2xl border border-ink-100 bg-white p-2 shadow-lift sm:flex-row sm:items-center"
        role="search"
      >
        <label htmlFor="hero-search" className="sr-only">
          {placeholder}
        </label>
        <div className="flex flex-1 items-center gap-2 px-3">
          <SearchIcon width={20} height={20} className="shrink-0 text-ink-400" />
          <input
            id="hero-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            className="w-full border-0 bg-transparent py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
          />
        </div>
        <button type="submit" className="btn-primary shrink-0">
          {cta}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-500">{popularLabel}</span>
        {suggestions.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => go(item)}
            className="rounded-full border border-ink-200 bg-white/80 px-3 py-1 text-xs font-medium text-ink-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
