import Link from 'next/link';
import { CheckIcon, QuizIcon, BookIcon, AwardIcon } from './Icons';
import { cn } from '@/lib/utils';

export type ActivityItem = {
  id: string;
  kind: 'lesson' | 'quiz' | 'enrolled' | 'certificate';
  text: string;
  href: string;
  at: string;
};

const styles: Record<ActivityItem['kind'], { icon: React.ReactNode; className: string }> = {
  lesson: { icon: <CheckIcon width={15} height={15} />, className: 'bg-emerald-50 text-emerald-600' },
  quiz: { icon: <QuizIcon width={15} height={15} />, className: 'bg-accent-50 text-accent-600' },
  enrolled: { icon: <BookIcon width={15} height={15} />, className: 'bg-brand-50 text-brand-600' },
  certificate: { icon: <AwardIcon width={15} height={15} />, className: 'bg-amber-50 text-amber-600' },
};

/** Timeline of the learner's own recent records — no invented events. */
export default function ActivityFeed({
  items,
  title,
  empty,
}: {
  items: ActivityItem[];
  title: string;
  empty: string;
}) {
  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
      <h2 className="text-lg font-bold">{title}</h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-500">{empty}</p>
      ) : (
        <ol className="mt-4 space-y-1">
          {items.map((item, index) => (
            <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
              {index < items.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute start-[13px] top-8 h-[calc(100%-1rem)] w-px bg-ink-100"
                />
              )}
              <span
                className={cn(
                  'relative grid h-7 w-7 shrink-0 place-items-center rounded-full',
                  styles[item.kind].className,
                )}
              >
                {styles[item.kind].icon}
              </span>
              <span className="min-w-0 flex-1">
                <Link
                  href={item.href}
                  className="block text-sm text-ink-700 transition-colors duration-200 hover:text-brand-700"
                >
                  {item.text}
                </Link>
                <span className="mt-0.5 block text-xs text-ink-400">{item.at}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
