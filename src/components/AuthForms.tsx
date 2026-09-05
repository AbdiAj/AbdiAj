'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import {
  loginAction,
  registerAction,
  forgotPasswordAction,
  resetPasswordAction,
  type FormState,
} from '@/actions/auth';
import { AlertIcon, CheckIcon } from './Icons';

const initial: FormState = { ok: false };

export type AuthStrings = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  loginButton: string;
  registerButton: string;
  forgotButton: string;
  resetButton: string;
  forgotLink: string;
  noAccount: string;
  haveAccount: string;
  signUp: string;
  signIn: string;
  orContinue: string;
  devLinkNote: string;
  loading: string;
};

function Alert({ kind, children }: { kind: 'error' | 'success'; children: React.ReactNode }) {
  const isError = kind === 'error';
  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={`mt-4 flex items-start gap-2 rounded-xl px-3.5 py-3 text-sm ${
        isError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'
      }`}
    >
      {isError ? (
        <AlertIcon width={16} height={16} className="mt-0.5 shrink-0" />
      ) : (
        <CheckIcon width={16} height={16} className="mt-0.5 shrink-0" />
      )}
      <span>{children}</span>
    </p>
  );
}

export function LoginForm({ strings, next }: { strings: AuthStrings; next?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="email" className="label">
          {strings.email}
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="label">
            {strings.password}
          </label>
          <Link href="/forgot-password" className="mb-1.5 text-xs font-medium text-brand-600 hover:underline">
            {strings.forgotLink}
          </Link>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="input"
        />
      </div>

      {state.error && <Alert kind="error">{state.error}</Alert>}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? strings.loading : strings.loginButton}
      </button>

      <p className="text-center text-sm text-ink-500">
        {strings.noAccount}{' '}
        <Link href="/register" className="font-semibold text-brand-600 hover:underline">
          {strings.signUp}
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ strings, next }: { strings: AuthStrings; next?: string }) {
  const [state, formAction, pending] = useActionState(registerAction, initial);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="name" className="label">
          {strings.name}
        </label>
        <input id="name" name="name" type="text" required autoComplete="name" className="input" />
      </div>
      <div>
        <label htmlFor="email" className="label">
          {strings.email}
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          {strings.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="confirmPassword" className="label">
          {strings.confirmPassword}
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
        />
      </div>

      {state.error && <Alert kind="error">{state.error}</Alert>}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? strings.loading : strings.registerButton}
      </button>

      <p className="text-center text-xs text-ink-400">{strings.orContinue}</p>

      <p className="text-center text-sm text-ink-500">
        {strings.haveAccount}{' '}
        <Link href="/login" className="font-semibold text-brand-600 hover:underline">
          {strings.signIn}
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm({ strings }: { strings: AuthStrings }) {
  const [state, formAction, pending] = useActionState(forgotPasswordAction, initial);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <div>
        <label htmlFor="email" className="label">
          {strings.email}
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>

      {state.error && <Alert kind="error">{state.error}</Alert>}
      {state.ok && state.message && (
        <Alert kind="success">
          {state.message}
          {state.resetUrl && (
            <>
              <br />
              <span className="mt-2 block text-xs opacity-80">{strings.devLinkNote}</span>
              <Link href={state.resetUrl} className="mt-1 block break-all font-semibold underline">
                {state.resetUrl}
              </Link>
            </>
          )}
        </Alert>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? strings.loading : strings.forgotButton}
      </button>

      <p className="text-center text-sm text-ink-500">
        <Link href="/login" className="font-semibold text-brand-600 hover:underline">
          {strings.signIn}
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ strings, token }: { strings: AuthStrings; token: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initial);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="password" className="label">
          {strings.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="confirmPassword" className="label">
          {strings.confirmPassword}
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
        />
      </div>

      {state.error && <Alert kind="error">{state.error}</Alert>}
      {state.ok && state.message && (
        <Alert kind="success">
          {state.message}{' '}
          <Link href="/login" className="font-semibold underline">
            {strings.signIn}
          </Link>
        </Alert>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? strings.loading : strings.resetButton}
      </button>
    </form>
  );
}
