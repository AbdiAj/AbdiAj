'use client';

import { useActionState } from 'react';
import { saveNoteAction, type LearningState } from '@/actions/learning';
import { CheckIcon } from './Icons';

const initial: LearningState = { ok: false };

export default function LessonNotes({
  lessonId,
  defaultValue,
  strings,
}: {
  lessonId: string;
  defaultValue: string;
  strings: { title: string; placeholder: string; save: string; saving: string };
}) {
  const [state, formAction, pending] = useActionState(saveNoteAction, initial);

  return (
    <form action={formAction} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
      <h3 className="font-bold">{strings.title}</h3>
      <input type="hidden" name="lessonId" value={lessonId} />
      <label htmlFor={`note-${lessonId}`} className="sr-only">
        {strings.placeholder}
      </label>
      <textarea
        id={`note-${lessonId}`}
        name="body"
        rows={6}
        defaultValue={defaultValue}
        placeholder={strings.placeholder}
        className="input mt-3 resize-y text-sm"
      />
      <div className="mt-3 flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn-secondary btn-sm">
          {pending ? strings.saving : strings.save}
        </button>
        {state.ok && state.message && (
          <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700" role="status">
            <CheckIcon width={15} height={15} />
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
