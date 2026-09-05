'use client';

import { useActionState, useState } from 'react';
import { submitQuizAction, type LearningState } from '@/actions/learning';
import { AlertIcon, CheckIcon, ChevronLeft, ChevronRight } from './Icons';
import { cn } from '@/lib/utils';

const initial: LearningState = { ok: false };

export type QuizQuestion = {
  id: string;
  prompt: string;
  answers: { id: string; text: string }[];
};

export type QuizFormStrings = {
  submit: string;
  submitting: string;
  previous: string;
  next: string;
  questionOf: string;
  answered: string;
  reviewAnswers: string;
  unanswered: string;
  goToQuestion: string;
  finish: string;
};

function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/**
 * One question at a time, with a progress bar, a jump-to-question strip and a
 * review step before submitting. Answers are graded on the server.
 */
export default function QuizForm({
  quizId,
  questions,
  strings,
}: {
  quizId: string;
  questions: QuizQuestion[];
  strings: QuizFormStrings;
}) {
  const [state, formAction, pending] = useActionState(submitQuizAction, initial);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);

  const total = questions.length;
  const answeredCount = Object.keys(answers).length;
  const reviewing = step >= total;
  const progress = Math.round((answeredCount / Math.max(1, total)) * 100);
  const question = questions[Math.min(step, total - 1)];

  function choose(questionId: string, answerId: string) {
    setAnswers((current) => ({ ...current, [questionId]: answerId }));
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="quizId" value={quizId} />

      {/* Every answer stays in the form even when its question is off-screen. */}
      {questions.map((item) => (
        <input
          key={item.id}
          type="hidden"
          name={`q_${item.id}`}
          value={answers[item.id] ?? ''}
        />
      ))}

      {/* Progress */}
      <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
        <div className="flex items-center justify-between text-xs font-medium text-ink-500">
          <span>
            {reviewing
              ? strings.reviewAnswers
              : format(strings.questionOf, { current: step + 1, total })}
          </span>
          <span className="tabular-nums">{format(strings.answered, { done: answeredCount, total })}</span>
        </div>
        <div
          className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ink-100"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={strings.answered}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(index)}
              aria-label={format(strings.goToQuestion, { n: index + 1 })}
              aria-current={index === step ? 'step' : undefined}
              className={cn(
                'h-7 w-7 rounded-lg text-xs font-semibold transition duration-200',
                index === step
                  ? 'bg-brand-600 text-white'
                  : answers[item.id]
                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    : 'bg-ink-100 text-ink-500 hover:bg-ink-200',
              )}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Question or review */}
      {reviewing ? (
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold">{strings.reviewAnswers}</h2>
          <ol className="mt-4 space-y-2.5">
            {questions.map((item, index) => {
              const chosen = item.answers.find((answer) => answer.id === answers[item.id]);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setStep(index)}
                    className="flex w-full items-start gap-3 rounded-xl border border-ink-100 p-3.5 text-start transition duration-200 hover:border-brand-200 hover:bg-brand-50/60"
                  >
                    <span
                      className={cn(
                        'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold',
                        chosen ? 'bg-emerald-500 text-white' : 'bg-amber-100 text-amber-700',
                      )}
                    >
                      {chosen ? <CheckIcon width={13} height={13} /> : index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink-800">{item.prompt}</span>
                      <span
                        className={cn(
                          'mt-0.5 block text-xs',
                          chosen ? 'text-ink-500' : 'font-medium text-amber-700',
                        )}
                      >
                        {chosen ? chosen.text : strings.unanswered}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <fieldset key={question.id} className="animate-fade-up rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
          <legend className="sr-only">{question.prompt}</legend>
          <p className="text-base font-semibold text-ink-900 sm:text-lg">{question.prompt}</p>

          <div className="mt-4 space-y-2.5">
            {question.answers.map((answer, index) => {
              const checked = answers[question.id] === answer.id;
              return (
                <label
                  key={answer.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition duration-200',
                    checked
                      ? 'border-brand-500 bg-brand-50 text-brand-900 shadow-sm'
                      : 'border-ink-200 hover:-translate-y-px hover:border-brand-300 hover:bg-ink-50',
                  )}
                >
                  <input
                    type="radio"
                    name={`choice_${question.id}`}
                    value={answer.id}
                    checked={checked}
                    onChange={() => choose(question.id, answer.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <span className="me-1 font-semibold text-ink-400">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{answer.text}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {state.error && (
        <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <AlertIcon width={16} height={16} />
          {state.error}
        </p>
      )}

      {/* Navigation */}
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white/95 p-4 shadow-lift backdrop-blur">
        <button
          type="button"
          onClick={() => setStep((current) => Math.max(0, current - 1))}
          disabled={step === 0}
          className="btn-secondary btn-sm"
        >
          <ChevronLeft width={15} height={15} className="rtl:rotate-180" />
          {strings.previous}
        </button>

        {reviewing ? (
          <button
            type="submit"
            disabled={pending || answeredCount < total}
            className="btn-primary"
          >
            {pending ? strings.submitting : strings.submit}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep((current) => Math.min(total, current + 1))}
            className="btn-primary btn-sm"
          >
            {step === total - 1 ? strings.finish : strings.next}
            <ChevronRight width={15} height={15} className="rtl:rotate-180" />
          </button>
        )}
      </div>
    </form>
  );
}
