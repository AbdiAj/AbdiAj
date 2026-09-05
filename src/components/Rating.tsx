import { StarIcon } from './Icons';
import { cn } from '@/lib/utils';

export default function Rating({
  value,
  count,
  size = 'sm',
  className,
}: {
  value: number;
  count?: number;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const dimension = size === 'md' ? 18 : 14;
  return (
    <span
      className={cn('inline-flex items-center gap-1.5', className)}
      aria-label={`Rating ${value} out of 5`}
    >
      <span className="flex items-center gap-0.5 text-accent-500">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            width={dimension}
            height={dimension}
            className={star <= Math.round(value) ? 'text-accent-500' : 'text-ink-200'}
          />
        ))}
      </span>
      <span className={cn('font-semibold text-ink-800', size === 'md' ? 'text-sm' : 'text-xs')}>
        {value > 0 ? value.toFixed(1) : '—'}
      </span>
      {typeof count === 'number' && (
        <span className={cn('text-ink-400', size === 'md' ? 'text-sm' : 'text-xs')}>({count})</span>
      )}
    </span>
  );
}
