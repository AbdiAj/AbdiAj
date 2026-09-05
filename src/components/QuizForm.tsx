'use client';

import { useActionState, useState } from 'react';
import { submitQuizAction, type LearningState } from '@/actions/learning';
import { AlertIcon, CheckIcon } from './Icons';
import { cn } from '@/lib/utils';

const initial: LearningState = { ok: false };

export type QuizQuestion = {
  id: string;
  prompt: string;
  answers: { id: string; text: string }[];
};

export default function QuizForm({
  quizId,
  questions,
  strings,
}: {
  quizId: string;
  questions: QuizQuestion[];
  strings: { submit: string; submitting: string; answered: string; of: string };
}) {
  const [state, formAction, pending] = useActionState(submitQuizAction, initial);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answered = Object.keys(answers).length;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="quizId" value={quizId} />

      {questions.map((question, index) => (
        <fieldset
          key={question.id}
          className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
        >
          <legend className="sr-only">{question.prompt}</legend>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            {index + 1} / {questions.length}
          </p>
          <p className="mt-2 text-base font-semibold text-ink-900">{question.prompt}</p>

          <div className="mt-4 space-y-2.5">
            {question.answers.map((answer) => {
              const checked = answers[question.id] === answer.id;
              return (
                <label
                  key={answer.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition',
                    checked
                      ? 'border-brand-500 bg-brand-50 text-brand-900'
                      : 'border-ink-200 hover:border-brand-300 hover:bg-ink-50',
                  )}
                >
                  <input
                    type="radio"
                    name={`q_${question.id}`}
                    value={answer.id}
                    checked={checked}
                    onChange={() =>
                      setAnswers((current) => ({ ...current, [question.id]: answer.id }))
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <span>{answer.text}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      {state.error && (
        <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <AlertIcon width={16} height={16} />
          {state.error}
        </p>
      )}

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white/95 p-4 shadow-lift backdrop-blur">
        <p className="text-sm text-ink-500">
          <CheckIcon width={15} height={15} className="me-1.5 inline text-emerald-600" />
          {answered} {strings.of} {questions.length} {strings.answered}
        </p>
        <button
          type="submit"
          disabled={pending || answered < questions.length}
          className="btn-primary"
        >
          {pending ? strings.submitting : strings.submit}
        </button>
      </div>
    </form>
  );
}
