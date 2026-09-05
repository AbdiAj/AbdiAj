'use client';

import { useActionState } from 'react';
import { updateProfileAction, changePasswordAction, type FormState } from '@/actions/auth';
import { CheckIcon, AlertIcon } from './Icons';

const initial: FormState = { ok: false };

function Feedback({ state }: { state: FormState }) {
  if (state.error) {
    return (
      <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
        <AlertIcon width={16} height={16} className="mt-0.5 shrink-0" />
        {state.error}
      </p>
    );
  }
  if (state.ok && state.message) {
    return (
      <p
        className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
        role="status"
      >
        <CheckIcon width={16} height={16} className="mt-0.5 shrink-0" />
        {state.message}
      </p>
    );
  }
  return null;
}

export function ProfileForm({
  user,
  strings,
}: {
  user: { name: string; email: string; bio: string | null; phone: string | null; country: string | null };
  strings: {
    accountDetails: string;
    name: string;
    email: string;
    phone: string;
    country: string;
    bio: string;
    save: string;
    saving: string;
  };
}) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initial);

  return (
    <form action={formAction} className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
      <h2 className="text-lg font-bold">{strings.accountDetails}</h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className="label">
            {strings.name}
          </label>
          <input
            id="profile-name"
            name="name"
            type="text"
            required
            defaultValue={user.name}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="profile-email" className="label">
            {strings.email}
          </label>
          <input
            id="profile-email"
            type="email"
            value={user.email}
            readOnly
            disabled
            className="input cursor-not-allowed bg-ink-50 text-ink-500"
          />
        </div>
        <div>
          <label htmlFor="profile-phone" className="label">
            {strings.phone}
          </label>
          <input
            id="profile-phone"
            name="phone"
            type="tel"
            defaultValue={user.phone ?? ''}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="profile-country" className="label">
            {strings.country}
          </label>
          <input
            id="profile-country"
            name="country"
            type="text"
            defaultValue={user.country ?? ''}
            className="input"
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="profile-bio" className="label">
          {strings.bio}
        </label>
        <textarea
          id="profile-bio"
          name="bio"
          rows={4}
          maxLength={600}
          defaultValue={user.bio ?? ''}
          className="input resize-y"
        />
      </div>

      <div className="mt-4 space-y-3">
        <Feedback state={state} />
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? strings.saving : strings.save}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm({
  strings,
}: {
  strings: {
    changePassword: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    save: string;
    saving: string;
  };
}) {
  const [state, formAction, pending] = useActionState(changePasswordAction, initial);

  return (
    <form action={formAction} className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
      <h2 className="text-lg font-bold">{strings.changePassword}</h2>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="current-password" className="label">
            {strings.currentPassword}
          </label>
          <input
            id="current-password"
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            className="input"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="new-password" className="label">
              {strings.newPassword}
            </label>
            <input
              id="new-password"
              name="newPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="confirm-new-password" className="label">
              {strings.confirmPassword}
            </label>
            <input
              id="confirm-new-password"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="input"
            />
          </div>
        </div>

        <Feedback state={state} />
        <button type="submit" disabled={pending} className="btn-secondary">
          {pending ? strings.saving : strings.save}
        </button>
      </div>
    </form>
  );
}
