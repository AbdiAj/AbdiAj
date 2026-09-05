import 'server-only';
import type { PaymentProvider } from '@prisma/client';
import { randomBytes } from 'crypto';

/**
 * Payment abstraction.
 *
 * The platform never talks to a gateway directly — everything goes through
 * `createCharge`. Two modes exist:
 *
 * 1. **Sandbox** (default). No gateway credentials are configured, so no money can
 *    move. The flow completes end to end for testing, every record is stored with
 *    provider `SANDBOX`, and the UI labels it as such. It never claims a real payment.
 *
 * 2. **Live**. Set `PAYMENTS_PROVIDER=stripe` and `STRIPE_SECRET_KEY` (or implement
 *    a local provider the same way) and `createCharge` returns the gateway's real
 *    result — usually `PENDING` with a redirect URL, settled later by the webhook at
 *    /api/payments/webhook.
 */

export type ChargeInput = {
  reference: string;
  amountCents: number;
  currency: string;
  provider: PaymentProvider;
  customerEmail: string;
  description: string;
  /** Mobile-money msisdn for EVC Plus / eDahab. */
  phone?: string;
  /** Sandbox only: which outcome to exercise. */
  simulate?: 'success' | 'fail';
};

export type ChargeResult =
  | { status: 'PAID'; providerRef: string; sandbox: boolean }
  | { status: 'FAILED'; providerRef: string; reason: string; sandbox: boolean }
  | { status: 'PENDING'; providerRef: string; redirectUrl: string; sandbox: boolean };

export function newReference(): string {
  return `BARO-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

/** True when no real gateway credentials are configured. */
export function isSandboxMode(): boolean {
  if (process.env.PAYMENTS_PROVIDER === 'stripe' && process.env.STRIPE_SECRET_KEY) return false;
  return true;
}

/**
 * Sandbox gateway. Moves no money and issues no real receipt — it only records the
 * outcome the tester asked for so the surrounding flow can be exercised.
 */
async function sandboxGateway(input: ChargeInput): Promise<ChargeResult> {
  const providerRef = `sandbox_${randomBytes(8).toString('hex')}`;
  if (input.simulate === 'fail') {
    return {
      status: 'FAILED',
      providerRef,
      reason: 'Sandbox mode: declined outcome selected at checkout.',
      sandbox: true,
    };
  }
  return { status: 'PAID', providerRef, sandbox: true };
}

async function stripeGateway(input: ChargeInput): Promise<ChargeResult> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return sandboxGateway(input);

  // Live integration point — install `stripe` and replace this block:
  //   const stripe = new Stripe(secret);
  //   const session = await stripe.checkout.sessions.create({
  //     mode: 'payment',
  //     client_reference_id: input.reference,
  //     customer_email: input.customerEmail,
  //     line_items: [{ quantity: 1, price_data: {
  //       currency: input.currency.toLowerCase(),
  //       unit_amount: input.amountCents,
  //       product_data: { name: input.description },
  //     } }],
  //     success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/status?ref=${input.reference}`,
  //     cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/status?ref=${input.reference}&state=failed`,
  //   });
  //   return { status: 'PENDING', providerRef: session.id, redirectUrl: session.url!, sandbox: false };
  throw new Error(
    'STRIPE_SECRET_KEY is set but the Stripe integration has not been implemented yet. ' +
      'Implement stripeGateway() in src/lib/payments.ts before enabling live payments.',
  );
}

export async function createCharge(input: ChargeInput): Promise<ChargeResult> {
  if (input.amountCents <= 0) {
    return { status: 'PAID', providerRef: 'free', sandbox: false };
  }
  if (process.env.PAYMENTS_PROVIDER === 'stripe') return stripeGateway(input);
  return sandboxGateway(input);
}
