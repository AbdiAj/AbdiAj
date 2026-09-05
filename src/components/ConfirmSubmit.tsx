'use client';

import { TrashIcon } from './Icons';

/** Destructive submit button that asks for confirmation before posting the form. */
export default function ConfirmSubmit({
  message,
  label,
  children,
  className = 'rounded-lg p-2 text-ink-500 transition hover:bg-red-50 hover:text-red-700',
}: {
  message: string;
  label: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      aria-label={label}
      title={label}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children ?? <TrashIcon width={16} height={16} />}
    </button>
  );
}
