'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  createToken,
  hashPassword,
  normalizeEmail,
  verifyPassword,
  getSession,
  PASSWORD_MIN_LENGTH,
} from '@/lib/auth';
import { createSessionCookie, destroySessionCookie } from '@/lib/session';
import { getDictionary, getLocale, isLocale, LOCALE_COOKIE } from '@/i18n';

export type FormState = {
  ok: boolean;
  error?: string;
  message?: string;
  /** Development helper so a reset link can be followed without an email service. */
  resetUrl?: string;
};

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(128),
  confirmPassword: z.string(),
});

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = await getLocale();
  const t = getDictionary(locale);

  const parsed = registerSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    if (issue?.path[0] === 'password') return { ok: false, error: t.auth.passwordShort };
    return { ok: false, error: t.errors.generic };
  }
  const { name, password, confirmPassword } = parsed.data;
  const email = normalizeEmail(parsed.data.email);

  if (password !== confirmPassword) return { ok: false, error: t.auth.passwordMismatch };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { ok: false, error: t.auth.emailTaken };

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hashPassword(password), locale },
    select: { id: true, name: true, email: true, role: true },
  });

  await createSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  const next = String(formData.get('next') ?? '/dashboard');
  redirect(next.startsWith('/') ? next : '/dashboard');
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const t = getDictionary(await getLocale());
  const email = normalizeEmail(String(formData.get('email') ?? ''));
  const password = String(formData.get('password') ?? '');

  if (!email || !password) return { ok: false, error: t.auth.invalidCredentials };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { ok: false, error: t.auth.invalidCredentials };
  }

  await createSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  const requested = String(formData.get('next') ?? '');
  const fallback = user.role === 'ADMIN' ? '/admin' : '/dashboard';
  redirect(requested.startsWith('/') ? requested : fallback);
}

export async function logoutAction(): Promise<void> {
  await destroySessionCookie();
  revalidatePath('/', 'layout');
  redirect('/?loggedOut=1');
}

export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = getDictionary(await getLocale());
  const email = normalizeEmail(String(formData.get('email') ?? ''));
  if (!email) return { ok: false, error: t.errors.generic };

  const user = await prisma.user.findUnique({ where: { email } });
  let resetUrl: string | undefined;

  if (user) {
    const token = createToken();
    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60), // 1 hour
      },
    });
    // In production this link is emailed. Without a mail provider configured we surface
    // it in the response so password reset remains a working flow.
    resetUrl = `/reset-password?token=${token}`;
  }

  return { ok: true, message: t.auth.resetSent, resetUrl };
}

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = getDictionary(await getLocale());
  const token = String(formData.get('token') ?? '');
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');

  if (password.length < PASSWORD_MIN_LENGTH) return { ok: false, error: t.auth.passwordShort };
  if (password !== confirmPassword) return { ok: false, error: t.auth.passwordMismatch };

  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { ok: false, error: t.auth.invalidToken };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash: await hashPassword(password) },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return { ok: true, message: t.auth.resetDone };
}

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(600).optional(),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().max(60).optional(),
});

export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = getDictionary(await getLocale());
  const session = await getSession();
  if (!session) return { ok: false, error: t.errors.unauthorized };

  const parsed = profileSchema.safeParse({
    name: formData.get('name'),
    bio: formData.get('bio') ?? undefined,
    phone: formData.get('phone') ?? undefined,
    country: formData.get('country') ?? undefined,
  });
  if (!parsed.success) return { ok: false, error: t.errors.generic };

  const user = await prisma.user.update({
    where: { id: session.userId },
    data: {
      name: parsed.data.name,
      bio: parsed.data.bio || null,
      phone: parsed.data.phone || null,
      country: parsed.data.country || null,
    },
    select: { id: true, name: true, email: true, role: true },
  });

  // Keep the session cookie's display name in sync.
  await createSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  revalidatePath('/dashboard/profile');
  revalidatePath('/', 'layout');
  return { ok: true, message: t.dashboard.profileUpdated };
}

export async function changePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const t = getDictionary(await getLocale());
  const session = await getSession();
  if (!session) return { ok: false, error: t.errors.unauthorized };

  const current = String(formData.get('currentPassword') ?? '');
  const next = String(formData.get('newPassword') ?? '');
  const confirm = String(formData.get('confirmPassword') ?? '');

  if (next.length < PASSWORD_MIN_LENGTH) return { ok: false, error: t.auth.passwordShort };
  if (next !== confirm) return { ok: false, error: t.auth.passwordMismatch };

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) {
    return { ok: false, error: t.auth.invalidCredentials };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next) },
  });

  return { ok: true, message: t.dashboard.passwordUpdated };
}

export async function setLocaleAction(locale: string, path: string): Promise<void> {
  if (!isLocale(locale)) return;
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });

  const session = await getSession();
  if (session) {
    await prisma.user.update({ where: { id: session.userId }, data: { locale } });
  }
  revalidatePath(path || '/', 'layout');
}
