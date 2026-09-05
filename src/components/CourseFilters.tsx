'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { SearchIcon, CloseIcon } from './Icons';
import { cn } from '@/lib/utils';

export type FilterStrings = {
  searchPlaceholder: string;
  category: string;
  level: string;
  price: string;
  sort: string;
  allCategories: string;
  allLevels: string;
  allPrices: string;
  freeOnly: string;
  paidOnly: string;
  clearFilters: string;
  filters: string;
  search: string;
  sortNewest: string;
  sortPopular: string;
  sortRating: string;
  sortPriceLow: string;
  sortPriceHigh: string;
  beginner: string;
  intermediate: string;
  advanced: string;
};

export default function CourseFilters({
  categories,
  strings,
}: {
  categories: { slug: string; label: string; count: number }[];
  strings: FilterStrings;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(params.get('q') ?? '');

  useEffect(() => {
    setQuery(params.get('q') ?? '');
  }, [params]);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    startTransition(() => {
      router.push(`${pathname}?${next.toString()}`, { scroll: false });
    });
  }

  const hasFilters = ['q', 'category', 'level', 'price', 'sort'].some((key) => params.get(key));

  return (
    <div className="space-y-4">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          update('q', query);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <SearchIcon
            width={18}
            height={18}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <label htmlFor="course-search" className="sr-only">
            {strings.searchPlaceholder}
          </label>
          <input
            id="course-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={strings.searchPlaceholder}
            className="input ps-11"
          />
        </div>
        <button type="submit" className="btn-primary shrink-0 px-5">
          {strings.search}
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label={strings.category}
          value={params.get('category') ?? 'all'}
          onChange={(value) => update('category', value)}
          options={[
            { value: 'all', label: strings.allCategories },
            ...categories.map((category) => ({
              value: category.slug,
              label: `${category.label} (${category.count})`,
            })),
          ]}
        />
        <Select
          label={strings.level}
          value={params.get('level') ?? 'all'}
          onChange={(value) => update('level', value)}
          options={[
            { value: 'all', label: strings.allLevels },
            { value: 'beginner', label: strings.beginner },
            { value: 'intermediate', label: strings.intermediate },
            { value: 'advanced', label: strings.advanced },
          ]}
        />
        <Select
          label={strings.price}
          value={params.get('price') ?? 'all'}
          onChange={(value) => update('price', value)}
          options={[
            { value: 'all', label: strings.allPrices },
            { value: 'free', label: strings.freeOnly },
            { value: 'paid', label: strings.paidOnly },
          ]}
        />
        <Select
          label={strings.sort}
          value={params.get('sort') ?? 'newest'}
          onChange={(value) => update('sort', value)}
          options={[
            { value: 'newest', label: strings.sortNewest },
            { value: 'popular', label: strings.sortPopular },
            { value: 'rating', label: strings.sortRating },
            { value: 'price-asc', label: strings.sortPriceLow },
            { value: 'price-desc', label: strings.sortPriceHigh },
          ]}
        />
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => startTransition(() => router.push(pathname, { scroll: false }))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        >
          <CloseIcon width={14} height={14} />
          {strings.clearFilters}
        </button>
      )}

      <div className={cn('h-0.5 rounded bg-brand-100 transition-opacity', pending ? 'opacity-100' : 'opacity-0')}>
        <div className={cn('h-full w-1/3 rounded bg-brand-500', pending && 'animate-pulse')} />
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const id = `filter-${label.replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input appearance-none bg-white pe-9"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23647693' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 0.85rem center',
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
