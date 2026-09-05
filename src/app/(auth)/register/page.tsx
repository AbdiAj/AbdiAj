import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getI18n } from '@/i18n';
import { getSession } from '@/lib/auth';
import { RegisterForm } from '@/components/AuthForms';

export const metadata: Metadata = {
  title: 'Create your free account',
  description: 'Join Baro Academy free and start learning practical, job-ready skills today.',
  alternates: { canonical: '/register' },
  robots: { index: true, follow: true },
};

type SearchParams = Promise<{ next?: string }>;

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const session = await getSession();
  if (session) redirect('/dashboard');

  const { t } = await getI18n();
  const { next } = await searchParams;

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">{t.auth.registerTitle}</h1>
      <p className="mt-2 text-ink-500">{t.auth.registerSubtitle}</p>
      <RegisterForm
        next={next}
        strings={{
          name: t.common.name,
          email: t.common.email,
          password: t.common.password,
          confirmPassword: t.common.confirmPassword,
          loginButton: t.auth.loginButton,
          registerButton: t.auth.registerButton,
          forgotButton: t.auth.forgotButton,
          resetButton: t.auth.resetButton,
          forgotLink: t.auth.forgotLink,
          noAccount: t.auth.noAccount,
          haveAccount: t.auth.haveAccount,
          signUp: t.auth.signUp,
          signIn: t.auth.signIn,
          orContinue: t.auth.orContinue,
          devLinkNote: t.auth.devLinkNote,
          showPassword: t.auth.showPassword,
          hidePassword: t.auth.hidePassword,
          loading: t.common.loading,
        }}
      />
    </>
  );
}
