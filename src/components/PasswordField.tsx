'use client';

import { useId, useState } from 'react';
import { EyeIcon, EyeOffIcon } from './Icons';

/** Password input with a show/hide toggle that stays accessible to screen readers. */
export default function PasswordField({
  id,
  name,
  label,
  autoComplete = 'current-password',
  required = true,
  minLength,
  showLabel,
  hideLabel,
  trailing,
}: {
  id?: string;
  name: string;
  label: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  showLabel: string;
  hideLabel: string;
  /** Optional element rendered next to the label, e.g. a "forgot password" link. */
  trailing?: React.ReactNode;
}) {
  const generatedId = useId();
  const fieldId = id ?? `${name}-${generatedId}`;
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={fieldId} className="label">
          {label}
        </label>
        {trailing}
      </div>
      <div className="relative">
        <input
          id={fieldId}
          name={name}
          type={visible ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          className="input pe-11"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          title={visible ? hideLabel : showLabel}
          className="absolute end-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-400 transition duration-200 hover:bg-ink-100 hover:text-ink-700"
        >
          {visible ? <EyeOffIcon width={17} height={17} /> : <EyeIcon width={17} height={17} />}
        </button>
      </div>
    </div>
  );
}
