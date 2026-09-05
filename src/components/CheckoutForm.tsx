'use client';

import { useState } from 'react';
import { payAction } from '@/actions/payments';
import { CreditCardIcon, PhoneIcon, ShieldIcon } from './Icons';
import { cn } from '@/lib/utils';

export type CheckoutStrings = {
  paymentMethod: string;
  methods: { stripe: string; evc: string; edahab: string; bank: string };
  methodNote: string;
  phoneLabel: string;
  payNow: string;
  processing: string;
  securedBy: string;
  simulate: string;
  simulateSuccess: string;
  simulateFail: string;
  sandboxBadge: string;
  sandboxTitle: string;
  sandboxBody: string;
  liveBadge: string;
};

export default function CheckoutForm({
  courseSlug,
  plan,
  amountLabel,
  sandbox,
  strings,
}: {
  courseSlug?: string;
  plan?: string;
  amountLabel: string;
  /** True when no gateway is configured: nothing is charged and the UI says so. */
  sandbox: boolean;
  strings: CheckoutStrings;
}) {
  const [method, setMethod] = useState('stripe');
  const [pending, setPending] = useState(false);

  const methods = [
    { id: 'stripe', label: strings.methods.stripe, icon: <CreditCardIcon width={18} height={18} /> },
    { id: 'evc', label: strings.methods.evc, icon: <PhoneIcon width={18} height={18} /> },
    { id: 'edahab', label: strings.methods.edahab, icon: <PhoneIcon width={18} height={18} /> },
    { id: 'bank', label: strings.methods.bank, icon: <ShieldIcon width={18} height={18} /> },
  ];

  const mobileMoney = method === 'evc' || method === 'edahab';

  return (
    <form action={payAction} onSubmit={() => setPending(true)} className="space-y-6">
      {courseSlug && <input type="hidden" name="courseSlug" value={courseSlug} />}
      {plan && <input type="hidden" name="plan" value={plan} />}
      <input type="hidden" name="method" value={method} />

      <fieldset>
        <legend className="text-sm font-semibold text-ink-900">{strings.paymentMethod}</legend>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {methods.map((item) => (
            <label
              key={item.id}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition',
                method === item.id
                  ? 'border-brand-500 bg-brand-50 text-brand-900'
                  : 'border-ink-200 hover:border-brand-300 hover:bg-ink-50',
              )}
            >
              <input
                type="radio"
                name="methodChoice"
                value={item.id}
                checked={method === item.id}
                onChange={() => setMethod(item.id)}
                className="h-4 w-4 accent-brand-600"
              />
              <span className={method === item.id ? 'text-brand-600' : 'text-ink-400'}>
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {mobileMoney && (
        <div>
          <label htmlFor="checkout-phone" className="label">
            {strings.phoneLabel}
          </label>
          <input
            id="checkout-phone"
            name="phone"
            type="tel"
            placeholder="61 234 5678"
            className="input"
            required
          />
        </div>
      )}

      {sandbox && (
        <fieldset className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <legend className="badge bg-amber-500 px-2.5 text-white">{strings.sandboxBadge}</legend>
          <p className="text-sm font-semibold text-amber-900">{strings.sandboxTitle}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-amber-800">{strings.sandboxBody}</p>

          <div className="mt-3 flex flex-wrap gap-4 text-sm text-amber-900">
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="simulate"
                value="success"
                defaultChecked
                className="h-4 w-4 accent-emerald-600"
              />
              {strings.simulateSuccess}
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="radio" name="simulate" value="fail" className="h-4 w-4 accent-red-600" />
              {strings.simulateFail}
            </label>
          </div>
        </fieldset>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? strings.processing : strings.payNow.replace('{amount}', amountLabel)}
      </button>

      <p className="flex items-center justify-center gap-2 text-xs text-ink-400">
        <ShieldIcon width={14} height={14} />
        {sandbox ? strings.methodNote : strings.securedBy}
      </p>
    </form>
  );
}
