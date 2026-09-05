'use client';

import { useState } from 'react';
import { saveQuizAction } from '@/actions/admin';
import { PlusIcon, TrashIcon } from './Icons';

type BuilderQuestion = {
  key: string;
  prompt: string;
  explanation: string;
  correct: number;
  answers: string[];
};

let counter = 0;
function emptyQuestion(): BuilderQuestion {
  counter += 1;
  return {
    key: `q-${Date.now()}-${counter}`,
    prompt: '',
    explanation: '',
    correct: 0,
    answers: ['', '', '', ''],
  };
}

export default function QuizBuilder({
  courseId,
  quizId,
  lessons,
  initial,
  strings,
}: {
  courseId: string;
  quizId?: string;
  lessons: { id: string; title: string }[];
  initial?: {
    title: string;
    description: string;
    passingScore: number;
    lessonId: string | null;
    questions: { prompt: string; explanation: string; correct: number; answers: string[] }[];
  };
  strings: {
    title: string;
    description: string;
    passingScore: string;
    lesson: string;
    noLesson: string;
    question: string;
    explanation: string;
    option: string;
    correctAnswer: string;
    addQuestion: string;
    remove: string;
    save: string;
  };
}) {
  const [questions, setQuestions] = useState<BuilderQuestion[]>(
    initial?.questions.length
      ? initial.questions.map((question) => ({ ...question, key: emptyQuestion().key }))
      : [emptyQuestion()],
  );

  function update(index: number, patch: Partial<BuilderQuestion>) {
    setQuestions((current) =>
      current.map((question, i) => (i === index ? { ...question, ...patch } : question)),
    );
  }

  return (
    <form action={saveQuizAction} className="space-y-5 p-5 sm:p-6">
      <input type="hidden" name="courseId" value={courseId} />
      {quizId && <input type="hidden" name="id" value={quizId} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="quiz-title" className="label">
            {strings.title}
          </label>
          <input
            id="quiz-title"
            name="title"
            required
            minLength={3}
            defaultValue={initial?.title}
            className="input"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="quiz-description" className="label">
            {strings.description}
          </label>
          <textarea
            id="quiz-description"
            name="description"
            rows={2}
            defaultValue={initial?.description}
            className="input resize-y"
          />
        </div>
        <div>
          <label htmlFor="quiz-lesson" className="label">
            {strings.lesson}
          </label>
          <select
            id="quiz-lesson"
            name="lessonId"
            defaultValue={initial?.lessonId ?? ''}
            className="input"
          >
            <option value="">{strings.noLesson}</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="quiz-passing" className="label">
            {strings.passingScore}
          </label>
          <input
            id="quiz-passing"
            name="passingScore"
            type="number"
            min={1}
            max={100}
            defaultValue={initial?.passingScore ?? 70}
            className="input"
          />
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((question, index) => (
          <fieldset key={question.key} className="rounded-2xl border border-ink-200 bg-ink-50/50 p-5">
            <div className="flex items-center justify-between">
              <legend className="text-sm font-bold text-ink-800">
                {strings.question} {index + 1}
              </legend>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => setQuestions((current) => current.filter((_, i) => i !== index))}
                  className="rounded-lg p-1.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label={strings.remove}
                >
                  <TrashIcon width={16} height={16} />
                </button>
              )}
            </div>

            <input
              name={`q${index}_prompt`}
              required
              value={question.prompt}
              onChange={(event) => update(index, { prompt: event.target.value })}
              placeholder={strings.question}
              className="input mt-3"
            />

            <div className="mt-3 space-y-2">
              {question.answers.map((answer, answerIndex) => (
                <div key={`${question.key}-a${answerIndex}`} className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name={`q${index}_correct`}
                    value={answerIndex}
                    checked={question.correct === answerIndex}
                    onChange={() => update(index, { correct: answerIndex })}
                    aria-label={`${strings.correctAnswer} ${answerIndex + 1}`}
                    className="h-4 w-4 shrink-0 accent-emerald-600"
                  />
                  <input
                    name={`q${index}_a${answerIndex}`}
                    value={answer}
                    onChange={(event) =>
                      update(index, {
                        answers: question.answers.map((item, i) =>
                          i === answerIndex ? event.target.value : item,
                        ),
                      })
                    }
                    placeholder={strings.option.replace('{n}', String(answerIndex + 1))}
                    className="input"
                    required={answerIndex < 2}
                  />
                </div>
              ))}
            </div>

            <input
              name={`q${index}_explanation`}
              value={question.explanation}
              onChange={(event) => update(index, { explanation: event.target.value })}
              placeholder={strings.explanation}
              className="input mt-3"
            />
          </fieldset>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setQuestions((current) => [...current, emptyQuestion()])}
          className="btn-secondary btn-sm"
        >
          <PlusIcon width={15} height={15} />
          {strings.addQuestion}
        </button>
        <button type="submit" className="btn-primary">
          {strings.save}
        </button>
      </div>
    </form>
  );
}
