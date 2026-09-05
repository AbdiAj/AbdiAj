import type { Metadata } from 'next';
import Link from 'next/link';
import { getI18n } from '@/i18n';
import { ResetPasswordForm } from '@/components/AuthForms';

export const metadata: Metadata = {
  title: 'Reset password',
  description: 'Choose a new password for your Baro Academy account.',
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ token?: string }>;

export default async function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const { t } = await getI18n();
  const { token } = await searchParams;

  if (!token) {
    return (
      <>
        <h1 className="font-display text-3xl font-extrabold">{t.auth.resetTitle}</h1>
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{t.auth.invalidToken}</p>
        <Link href="/forgot-password" className="btn-primary mt-6">
          {t.auth.forgotButton}
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">{t.auth.resetTitle}</h1>
      <p className="mt-2 text-ink-500">{t.auth.resetSubtitle}</p>
      <ResetPasswordForm
        token={token}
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
