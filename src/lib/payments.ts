import 'server-only';
import type { PaymentProvider } from '@prisma/client';
import { randomBytes } from 'crypto';

/**
 * Payment abstraction.
 *
 * The platform never talks to a gateway directly — it goes through `createCharge`.
 * To go live with Stripe, implement `stripeGateway` below (create a PaymentIntent /
 * Checkout Session and return its redirect URL) and set PAYMENTS_PROVIDER=stripe.
 * Local providers (EVC Plus, eDahab) follow the same contract: take an amount and a
 * customer reference, return either an immediate result or a redirect URL, then confirm
 * the payment through the webhook route at /api/payments/webhook.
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
  /** Used by the mock gateway to exercise the failure path. */
  simulate?: 'success' | 'fail';
};

export type ChargeResult =
  | { status: 'PAID'; providerRef: string }
  | { status: 'FAILED'; providerRef: string; reason: string }
  | { status: 'PENDING'; providerRef: string; redirectUrl: string };

export function newReference(): string {
  return `BARO-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

async function mockGateway(input: ChargeInput): Promise<ChargeResult> {
  const providerRef = `mock_${randomBytes(8).toString('hex')}`;
  // Deterministic: the checkout form decides which path to exercise.
  if (input.simulate === 'fail') {
    return { status: 'FAILED', providerRef, reason: 'Card declined by issuer (simulated).' };
  }
  return { status: 'PAID', providerRef };
}

async function stripeGateway(input: ChargeInput): Promise<ChargeResult> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    // No key configured yet — fall back so the flow still works in development.
    return mockGateway(input);
  }
  // Live integration point:
  //   const stripe = new Stripe(secret);
  //   const session = await stripe.checkout.sessions.create({ ... });
  //   return { status: 'PENDING', providerRef: session.id, redirectUrl: session.url! };
  return mockGateway(input);
}

export async function createCharge(input: ChargeInput): Promise<ChargeResult> {
  if (input.amountCents <= 0) {
    return { status: 'PAID', providerRef: 'free' };
  }
  switch (process.env.PAYMENTS_PROVIDER) {
    case 'stripe':
      return stripeGateway(input);
    default:
      return mockGateway(input);
  }
}
