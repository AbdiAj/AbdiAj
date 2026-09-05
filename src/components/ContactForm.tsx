'use client';

import { useActionState } from 'react';
import { sendContactMessageAction, type ContactState } from '@/actions/contact';
import { CheckIcon, AlertIcon } from './Icons';

const initial: ContactState = { ok: false };

export default function ContactForm({
  strings,
  defaults,
}: {
  strings: {
    name: string;
    email: string;
    subject: string;
    message: string;
    send: string;
    loading: string;
    sentNote: string;
  };
  defaults?: { name?: string; email?: string };
}) {
  const [state, formAction, pending] = useActionState(sendContactMessageAction, initial);

  if (state.ok && state.message) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center" role="status">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white">
          <CheckIcon width={22} height={22} />
        </span>
        <p className="mt-4 font-semibold text-emerald-900">{state.message}</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-emerald-800">
          {strings.sentNote}
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">
            {strings.name}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            defaultValue={defaults?.name}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">
            {strings.email}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            defaultValue={defaults?.email}
            className="input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="label">
          {strings.subject}
        </label>
        <input id="contact-subject" name="subject" type="text" required className="input" />
      </div>

      <div>
        <label htmlFor="contact-message" className="label">
          {strings.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          rows={6}
          className="input resize-y"
        />
      </div>

      {state.error && (
        <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700" role="alert">
          <AlertIcon width={16} height={16} className="mt-0.5 shrink-0" />
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">
        {pending ? strings.loading : strings.send}
      </button>
    </form>
  );
}
