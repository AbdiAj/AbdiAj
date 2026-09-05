import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const schema = z.object({ email: z.string().trim().email() });

/** Newsletter sign-ups are stored as contact messages so the team sees them in the admin area. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid email address.' }, { status: 400 });
  }

  await prisma.contactMessage.create({
    data: {
      name: 'Newsletter subscriber',
      email: parsed.data.email,
      subject: 'Newsletter subscription',
      message: `${parsed.data.email} subscribed to the Baro Academy newsletter.`,
    },
  });

  return NextResponse.json({ ok: true });
}
