'use server';

import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { getDictionary, getLocale } from '@/i18n';

export type ContactState = { ok: boolean; error?: string; message?: string };

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().min(10).max(3000),
});

export async function sendContactMessageAction(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const t = getDictionary(await getLocale());

  const parsed = schema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message'),
  });
  if (!parsed.success) return { ok: false, error: t.errors.generic };

  const session = await getSession();

  await prisma.contactMessage.create({
    data: { ...parsed.data, userId: session?.userId ?? null },
  });

  return { ok: true, message: t.contact.sent };
}
