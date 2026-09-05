import { cn } from '@/lib/utils';

export default function StatCard({
  value,
  label,
  icon,
  className,
}: {
  value: string;
  label: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-2xl border border-ink-100 bg-white p-6 text-center shadow-card', className)}>
      {icon && (
        <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
          {icon}
        </span>
      )}
      <p className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{value}</p>
      <p className="mt-1.5 text-sm text-ink-500">{label}</p>
    </div>
  );
}
