import 'server-only';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import { readSession, type SessionPayload } from './session';

export const PASSWORD_MIN_LENGTH = 8;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createToken(bytes = 32): string {
  return randomBytes(bytes).toString('hex');
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Session payload from the cookie (cheap — no DB call). */
export async function getSession(): Promise<SessionPayload | null> {
  return readSession();
}

/** Full user record for the logged-in visitor, or null. */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      bio: true,
      phone: true,
      country: true,
      locale: true,
      createdAt: true,
    },
  });
  return user;
}

export async function requireUser(redirectTo = '/login') {
  const user = await getCurrentUser();
  if (!user) redirect(redirectTo);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'ADMIN') redirect('/dashboard?error=forbidden');
  return user;
}
