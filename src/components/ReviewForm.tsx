'use client';

import { useActionState, useState } from 'react';
import { submitReviewAction, type ActionState } from '@/actions/courses';
import { StarIcon } from './Icons';
import { cn } from '@/lib/utils';

const initial: ActionState = { ok: false };

export default function ReviewForm({
  slug,
  strings,
  existing,
}: {
  slug: string;
  strings: {
    writeReview: string;
    yourRating: string;
    placeholder: string;
    submit: string;
    titleLabel: string;
  };
  existing?: { rating: number; title: string | null; body: string } | null;
}) {
  const [state, formAction, pending] = useActionState(submitReviewAction, initial);
  const [rating, setRating] = useState(existing?.rating ?? 5);

  return (
    <form action={formAction} className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
      <h3 className="text-lg font-bold">{strings.writeReview}</h3>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating} />

      <fieldset className="mt-4">
        <legend className="label">{strings.yourRating}</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} / 5`}
              aria-pressed={rating === star}
              className="rounded p-1 transition hover:scale-110"
            >
              <StarIcon
                width={24}
                height={24}
                className={star <= rating ? 'text-accent-500' : 'text-ink-200'}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4">
        <label htmlFor="review-title" className="label">
          {strings.titleLabel}
        </label>
        <input
          id="review-title"
          name="title"
          type="text"
          maxLength={120}
          defaultValue={existing?.title ?? ''}
          className="input"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="review-body" className="sr-only">
          {strings.placeholder}
        </label>
        <textarea
          id="review-body"
          name="body"
          required
          minLength={10}
          rows={4}
          defaultValue={existing?.body ?? ''}
          placeholder={strings.placeholder}
          className="input resize-y"
        />
      </div>

      {state.error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}
      {state.ok && state.message && (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700" role="status">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className={cn('btn-primary mt-4')}>
        {strings.submit}
      </button>
    </form>
  );
}
