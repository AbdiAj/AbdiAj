'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, PlayIcon, QuizIcon, CheckIcon, FileIcon } from './Icons';
import { cn } from '@/lib/utils';

export type CurriculumLesson = {
  id: string;
  title: string;
  slug: string;
  durationMin: number;
  section: string;
  isPreview: boolean;
  hasQuiz: boolean;
  completed?: boolean;
};

export default function Curriculum({
  lessons,
  courseSlug,
  enrolled,
  strings,
}: {
  lessons: CurriculumLesson[];
  courseSlug: string;
  enrolled: boolean;
  strings: { preview: string; locked: string; minutes: string; quiz: string; lessons: string };
}) {
  const sections = lessons.reduce<Record<string, CurriculumLesson[]>>((acc, lesson) => {
    (acc[lesson.section] ??= []).push(lesson);
    return acc;
  }, {});
  const sectionNames = Object.keys(sections);
  const [open, setOpen] = useState<string[]>(sectionNames.slice(0, 1));

  function toggle(name: string) {
    setOpen((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }

  return (
    <div className="divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
      {sectionNames.map((name) => {
        const items = sections[name];
        const isOpen = open.includes(name);
        const total = items.reduce((sum, item) => sum + item.durationMin, 0);
        return (
          <div key={name}>
            <button
              type="button"
              onClick={() => toggle(name)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 bg-ink-50/60 px-5 py-4 text-start transition hover:bg-ink-50"
            >
              <span className="flex items-center gap-2.5 font-semibold text-ink-900">
                <ChevronDown
                  width={18}
                  height={18}
                  className={cn('shrink-0 text-ink-400 transition-transform', isOpen && 'rotate-180')}
                />
                {name}
              </span>
              <span className="shrink-0 text-xs text-ink-500">
                {items.length} {strings.lessons} · {total} {strings.minutes}
              </span>
            </button>

            {isOpen && (
              <ul className="divide-y divide-ink-50">
                {items.map((lesson) => {
                  const accessible = enrolled || lesson.isPreview;
                  const Row = (
                    <span className="flex w-full items-center gap-3 px-5 py-3.5">
                      <span
                        className={cn(
                          'grid h-8 w-8 shrink-0 place-items-center rounded-lg',
                          lesson.completed
                            ? 'bg-emerald-50 text-emerald-600'
                            : accessible
                              ? 'bg-brand-50 text-brand-600'
                              : 'bg-ink-100 text-ink-400',
                        )}
                      >
                        {lesson.completed ? (
                          <CheckIcon width={15} height={15} />
                        ) : accessible ? (
                          <PlayIcon width={13} height={13} />
                        ) : (
                          <FileIcon width={14} height={14} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink-800">
                          {lesson.title}
                        </span>
                        {!accessible && (
                          <span className="mt-0.5 block text-xs text-ink-400">{strings.locked}</span>
                        )}
                      </span>
                      {lesson.hasQuiz && (
                        <span className="badge hidden shrink-0 bg-accent-50 text-accent-700 sm:inline-flex">
                          <QuizIcon width={12} height={12} />
                          {strings.quiz}
                        </span>
                      )}
                      {lesson.isPreview && !enrolled && (
                        <span className="badge shrink-0 bg-emerald-50 text-emerald-700">
                          {strings.preview}
                        </span>
                      )}
                      <span className="shrink-0 text-xs tabular-nums text-ink-400">
                        {lesson.durationMin} {strings.minutes}
                      </span>
                    </span>
                  );

                  return (
                    <li key={lesson.id}>
                      {accessible ? (
                        <Link
                          href={`/learn/${courseSlug}/${lesson.slug}`}
                          className="block transition hover:bg-brand-50/50"
                        >
                          {Row}
                        </Link>
                      ) : (
                        <span className="block cursor-not-allowed opacity-70">{Row}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
