'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Adds a one-shot scroll-reveal to its children. Falls back to visible without JS or IO. */
export default function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = 'div',
  id,
  variant = 'up',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'article' | 'ol';
  id?: string;
  variant?: 'up' | 'left' | 'right' | 'scale';
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      node.classList.add('is-visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.style.transitionDelay = `${delay}ms`;
            el.classList.add('is-visible');
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <Tag
      ref={ref as never}
      id={id}
      className={cn(
        'min-w-0',
        variant === 'left'
          ? 'reveal-left'
          : variant === 'right'
            ? 'reveal-right'
            : variant === 'scale'
              ? 'reveal-scale'
              : 'reveal',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
