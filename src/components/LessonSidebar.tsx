'use client';

import Link from 'next/link';
import { useState } from 'react';
import ProgressBar from './ProgressBar';
import { CheckIcon, PlayIcon, QuizIcon, ChevronDown, ChevronLeft } from './Icons';
import { cn } from '@/lib/utils';

export type SidebarLesson = {
  id: string;
  slug: string;
  title: string;
  section: string;
  durationMin: number;
  completed: boolean;
  hasQuiz: boolean;
};

export default function LessonSidebar({
  courseSlug,
  courseTitle,
  lessons,
  currentSlug,
  progressPct,
  strings,
}: {
  courseSlug: string;
  courseTitle: string;
  lessons: SidebarLesson[];
  currentSlug?: string;
  progressPct: number;
  strings: {
    courseContent: string;
    courseProgress: string;
    minutes: string;
    quiz: string;
    backToCourse: string;
  };
}) {
  const sections = lessons.reduce<Record<string, SidebarLesson[]>>((acc, lesson) => {
    (acc[lesson.section] ??= []).push(lesson);
    return acc;
  }, {});
  const sectionNames = Object.keys(sections);
  const currentSection =
    lessons.find((lesson) => lesson.slug === currentSlug)?.section ?? sectionNames[0];
  const [open, setOpen] = useState<string[]>([currentSection]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink-100 p-5">
        <Link
          href={`/courses/${courseSlug}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 transition hover:text-brand-700"
        >
          <ChevronLeft width={14} height={14} className="rtl:rotate-180" />
          {strings.backToCourse}
        </Link>
        <h2 className="mt-2.5 line-clamp-2 font-bold text-ink-900">{courseTitle}</h2>
        <div className="mt-4">
          <ProgressBar value={progressPct} showLabel label={strings.courseProgress} />
        </div>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto">
        <p className="px-5 pb-2 pt-4 text-xs font-semibold uppercase tracking-wide text-ink-400">
          {strings.courseContent}
        </p>

        {sectionNames.map((name) => {
          const items = sections[name];
          const isOpen = open.includes(name);
          const done = items.filter((item) => item.completed).length;
          return (
            <div key={name} className="border-b border-ink-50 last:border-0">
              <button
                type="button"
                onClick={() =>
                  setOpen((current) =>
                    current.includes(name)
                      ? current.filter((item) => item !== name)
                      : [...current, name],
                  )
                }
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-2 px-5 py-3 text-start transition hover:bg-ink-50"
              >
                <span className="text-sm font-semibold text-ink-800">{name}</span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-ink-400">
                  {done}/{items.length}
                  <ChevronDown
                    width={15}
                    height={15}
                    className={cn('transition-transform', isOpen && 'rotate-180')}
                  />
                </span>
              </button>

              {isOpen && (
                <ul className="pb-2">
                  {items.map((lesson) => {
                    const active = lesson.slug === currentSlug;
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={`/learn/${courseSlug}/${lesson.slug}`}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex items-start gap-2.5 border-s-2 px-5 py-2.5 text-sm transition',
                            active
                              ? 'border-brand-600 bg-brand-50 font-medium text-brand-800'
                              : 'border-transparent text-ink-600 hover:bg-ink-50',
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full',
                              lesson.completed
                                ? 'bg-emerald-500 text-white'
                                : 'border border-ink-200 text-ink-300',
                            )}
                          >
                            {lesson.completed ? (
                              <CheckIcon width={11} height={11} />
                            ) : (
                              <PlayIcon width={8} height={8} />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block leading-snug">{lesson.title}</span>
                            <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-400">
                              {lesson.durationMin} {strings.minutes}
                              {lesson.hasQuiz && (
                                <span className="inline-flex items-center gap-1 text-accent-600">
                                  <QuizIcon width={11} height={11} />
                                  {strings.quiz}
                                </span>
                              )}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
